import 'dotenv/config';
import crypto from 'node:crypto';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../dist');

const PORT = Number(process.env.PORT || 3001);
const SMTP_HOST = (process.env.SMTP_HOST || '').trim();
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const SMTP_SECURE = String(process.env.SMTP_SECURE ?? 'true').toLowerCase() === 'true';
const SMTP_USER = (process.env.SMTP_USER || '').trim();
const SMTP_PASS = process.env.SMTP_PASS || '';
const SMTP_FROM = (process.env.SMTP_FROM || SMTP_USER || 'info@ovalglobal.com.tr').trim();
const SMTP_TO = (process.env.SMTP_TO || 'info@ovalglobal.com.tr').trim();
const TURNSTILE_SECRET_KEY = (process.env.TURNSTILE_SECRET_KEY || '').trim();
const turnstileConfigured = Boolean(TURNSTILE_SECRET_KEY);
const CORS_ORIGINS = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Self-hosted HMAC signing secret for single-use anti-bot challenges (no third-party account needed)
const CHALLENGE_SECRET =
  (process.env.CHALLENGE_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');
const POW_DIFFICULTY = 3; // 3 leading hex zeros (~4096 SHA-256 hashes, ~15-35ms in browser)
const CHALLENGE_MIN_AGE_MS = 3 * 1000; // Minimum 3s human fill time (verified server-side)
const CHALLENGE_MAX_AGE_MS = 30 * 60 * 1000; // Challenge expires after 30 minutes

const smtpConfigured = Boolean(SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS);

const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      connectionTimeout: 12000,
      greetingTimeout: 12000,
      socketTimeout: 15000,
    })
  : null;

// --- Server-side silent anti-bot, 1-minute cooldown & flood protection ---
const COOLDOWN_MS = 60 * 1000; // Silent 1-minute cooldown per IP and per email
const HOURLY_WINDOW_MS = 60 * 60 * 1000; // 1 hour rolling window
const MAX_PER_HOUR_PER_ENTITY = 3; // Max 3 submissions/hour per IP or email
const GLOBAL_MAX_PER_HOUR = 30; // Global SMTP circuit-breaker against distributed botnets
const DUPLICATE_WINDOW_MS = 15 * 60 * 1000; // 15-minute duplicate payload lock
const MAX_BODY_BYTES = 32 * 1024; // 32 KB max payload

const ipSubmissions = new Map(); // ip -> number[]
const emailSubmissions = new Map(); // normalized email -> number[]
const recentFingerprints = new Map(); // fingerprint -> timestamp
const usedChallenges = new Map(); // challenge -> usedAt timestamp
let globalSubmissions = []; // number[]

function pruneOldEntries() {
  const now = Date.now();
  for (const [ip, times] of ipSubmissions.entries()) {
    const fresh = times.filter((ts) => now - ts < HOURLY_WINDOW_MS);
    if (fresh.length === 0) ipSubmissions.delete(ip);
    else ipSubmissions.set(ip, fresh);
  }
  for (const [email, times] of emailSubmissions.entries()) {
    const fresh = times.filter((ts) => now - ts < HOURLY_WINDOW_MS);
    if (fresh.length === 0) emailSubmissions.delete(email);
    else emailSubmissions.set(email, fresh);
  }
  for (const [fp, ts] of recentFingerprints.entries()) {
    if (now - ts > DUPLICATE_WINDOW_MS) recentFingerprints.delete(fp);
  }
  for (const [ch, ts] of usedChallenges.entries()) {
    if (now - ts > CHALLENGE_MAX_AGE_MS + 60_000) usedChallenges.delete(ch);
  }
  globalSubmissions = globalSubmissions.filter((ts) => now - ts < HOURLY_WINDOW_MS);
}

setInterval(pruneOldEntries, 5 * 60 * 1000).unref();

function signChallenge(challenge, issuedAt, difficulty) {
  return crypto
    .createHmac('sha256', CHALLENGE_SECRET)
    .update(`${challenge}.${issuedAt}.${difficulty}`)
    .digest('hex');
}

function verifyChallengeToken({ challenge, issuedAt, difficulty, sig, powNonce }) {
  if (
    typeof challenge !== 'string' ||
    challenge.length < 16 ||
    challenge.length > 128 ||
    typeof sig !== 'string' ||
    typeof powNonce !== 'string' ||
    powNonce.length === 0 ||
    powNonce.length > 32
  ) {
    return { valid: false, reason: 'invalid_challenge' };
  }

  const issuedMs = Number(issuedAt);
  const diff = Number(difficulty);
  if (!Number.isFinite(issuedMs) || diff !== POW_DIFFICULTY) {
    return { valid: false, reason: 'invalid_challenge' };
  }

  const expectedSig = signChallenge(challenge, issuedMs, diff);
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, reason: 'invalid_signature' };
  }

  const age = Date.now() - issuedMs;
  if (age < CHALLENGE_MIN_AGE_MS) {
    return { valid: false, reason: 'too_fast' };
  }
  if (age > CHALLENGE_MAX_AGE_MS) {
    return { valid: false, reason: 'challenge_expired' };
  }

  if (usedChallenges.has(challenge)) {
    return { valid: false, reason: 'challenge_reused' };
  }

  const hash = crypto
    .createHash('sha256')
    .update(`${challenge}:${powNonce}`)
    .digest('hex');

  if (!hash.startsWith('0'.repeat(diff))) {
    return { valid: false, reason: 'invalid_pow' };
  }

  return { valid: true };
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function cleanSingleLine(value, maxLen) {
  return String(value ?? '')
    .replace(/[\r\n\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultiLine(value, maxLen) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function countUrls(text) {
  const matches = String(text || '').match(/(?:https?:\/\/|www\.)\S+/gi);
  return matches ? matches.length : 0;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && (CORS_ORIGINS.length === 0 || CORS_ORIGINS.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function sendJson(req, res, statusCode, body) {
  setCorsHeaders(req, res);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let bytes = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

const SERVICE_LABELS_TR = {
  'Air Freight': 'Uluslararası Hava Kargo',
  'Ocean Freight': 'Denizyolu Taşımacılığı (FCL / LCL)',
  'Road Freight': 'Karayolu Taşımacılığı (FTL / LTL)',
  'Container Services': "Konteyner Hizmetleri (20' / 40' / HC / Reefer)",
  Warehousing: 'Depolama ve Dağıtım',
  'Other Logistics Services': 'Diğer Lojistik Hizmetleri',
};

function buildEmailContent(data, meta) {
  const serviceLabel = SERVICE_LABELS_TR[data.serviceType] || data.serviceType;
  const route =
    data.origin && data.destination
      ? `${data.origin} -> ${data.destination}`
      : data.origin || data.destination || 'Belirtilmedi';

  const subject = `[OVAL GLOBAL Teklif] ${serviceLabel} — ${data.fullName}`;

  const rows = [
    ['Ad Soyad', data.fullName],
    ['E-posta', data.email],
    ['Firma Adı', data.companyName || '—'],
    ['Telefon', data.phone || '—'],
    ['Hizmet Türü', serviceLabel],
    ['Güzergâh (Çıkış → Varış)', route],
    ['Yük Ağırlığı', data.cargoWeight || '—'],
    ['Yük Ölçüleri / Hacim', data.cargoDimensions || '—'],
    ['Ek Detaylar', data.additionalDetails || '—'],
  ];

  const text = [
    'OVAL GLOBAL LOJİSTİK — YENİ WEB TEKLİF TALEBİ',
    '==============================================',
    ...rows.map(([label, val]) => `${label}: ${val}`),
    '----------------------------------------------',
    `Gönderim Zamanı: ${meta.timestamp}`,
    `Dil: ${(data.language || 'tr').toUpperCase()}`,
  ].join('\n');

  const tableRowsHtml = rows
    .map(
      ([label, val]) => `
      <tr>
        <td style="padding:11px 14px;border-bottom:1px solid #E2E8F0;width:36%;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.04em;vertical-align:top;">
          ${escapeHtml(label)}
        </td>
        <td style="padding:11px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#002B5B;font-weight:600;white-space:pre-wrap;vertical-align:top;">
          ${escapeHtml(val)}
        </td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="tr">
  <body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#002B5B;">
    <div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;">
      <div style="background:#002B5B;padding:24px 28px;color:#FFFFFF;">
        <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#38BDF8;font-weight:700;">
          OVAL GLOBAL LOJİSTİK · WEB TEKLİF TALEBİ
        </div>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.25;font-weight:700;color:#FFFFFF;">
          ${escapeHtml(serviceLabel)}
        </h1>
        <p style="margin:6px 0 0;font-size:13px;color:#CBD5E1;">
          ${escapeHtml(data.fullName)} &lt;${escapeHtml(data.email)}&gt;
        </p>
      </div>

      <div style="padding:20px 28px 24px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          ${tableRowsHtml}
        </table>

        <div style="margin-top:20px;padding:12px 14px;background:#F8FAFC;border-left:3px solid #0057FF;font-size:12px;color:#475569;">
          Bu mesaja doğrudan <strong>Yanıtla (Reply)</strong> yaptığınızda yanıtınız otomatik olarak müşterinin e-posta adresine (<strong>${escapeHtml(data.email)}</strong>) gider.
        </div>
        <p style="margin:14px 0 0;font-size:11px;color:#94A3B8;">
          Gönderim: ${escapeHtml(meta.timestamp)} · Dil: ${escapeHtml((data.language || 'tr').toUpperCase())}
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

function serveStaticIfBuilt(req, res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    sendJson(req, res, 404, { ok: false, error: 'not_found' });
    return;
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    setCorsHeaders(req, res);
    res.writeHead(204);
    res.end();
    return;
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(req, res, 200, {
      ok: true,
      smtpConfigured,
      turnstileConfigured,
      antiBot: turnstileConfigured
        ? 'cloudflare-turnstile+pow+cooldown'
        : 'self-hosted-pow-and-cooldown',
      cooldownSeconds: COOLDOWN_MS / 1000,
      to: SMTP_TO,
    });
    return;
  }

  // Issues a signed, single-use anti-bot challenge token (zero third-party accounts)
  if (pathname === '/api/quote-challenge' && req.method === 'GET') {
    const challenge = crypto.randomBytes(16).toString('hex');
    const issuedAt = Date.now();
    const sig = signChallenge(challenge, issuedAt, POW_DIFFICULTY);
    sendJson(req, res, 200, {
      ok: true,
      challenge,
      issuedAt,
      difficulty: POW_DIFFICULTY,
      sig,
    });
    return;
  }

  if (pathname === '/api/quote' && req.method === 'POST') {
    if (!transporter) {
      sendJson(req, res, 503, {
        ok: false,
        error: 'smtp_not_configured',
        message: 'SMTP configuration is incomplete on the server.',
      });
      return;
    }

    // Reject cross-origin automated posts if CORS_ORIGIN is configured
    const origin = req.headers.origin;
    if (origin && CORS_ORIGINS.length > 0 && !CORS_ORIGINS.includes(origin)) {
      sendJson(req, res, 403, { ok: false, error: 'forbidden_origin' });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const code = err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      sendJson(req, res, code, { ok: false, error: err.message.toLowerCase() });
      return;
    }

    // 1. Dual invisible honeypot anti-bot trap
    if (
      (body.company_website && String(body.company_website).trim().length > 0) ||
      (body.fax_number && String(body.fax_number).trim().length > 0)
    ) {
      sendJson(req, res, 400, { ok: false, error: 'bot_blocked' });
      return;
    }

    // 1b. Cloudflare Turnstile server-side verification (active whenever TURNSTILE_SECRET_KEY is configured)
    if (turnstileConfigured) {
      const turnstileToken = String(body.turnstileToken || '').trim();
      if (!turnstileToken) {
        sendJson(req, res, 400, { ok: false, error: 'turnstile_required' });
        return;
      }

      try {
        const params = new URLSearchParams({
          secret: TURNSTILE_SECRET_KEY,
          response: turnstileToken,
          remoteip: getClientIp(req),
        });
        const verifyRes = await fetch(
          'https://challenges.cloudflare.com/turnstile/v0/siteverify',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString(),
          }
        );
        const verifyJson = await verifyRes.json();
        if (!verifyJson?.success) {
          sendJson(req, res, 400, { ok: false, error: 'turnstile_failed' });
          return;
        }
      } catch (err) {
        console.error('[Turnstile] Verification error:', err?.message || err);
        sendJson(req, res, 502, { ok: false, error: 'turnstile_failed' });
        return;
      }
    }

    // 2. Self-hosted cryptographic challenge + min fill time + silent SHA-256 Proof-of-Work
    const challengeCheck = verifyChallengeToken({
      challenge: body.challenge,
      issuedAt: body.issuedAt,
      difficulty: body.difficulty,
      sig: body.sig,
      powNonce: body.powNonce,
    });

    if (!challengeCheck.valid) {
      sendJson(req, res, 400, {
        ok: false,
        error:
          challengeCheck.reason === 'challenge_expired' ? 'challenge_expired' : 'bot_blocked',
      });
      return;
    }

    const data = {
      fullName: cleanSingleLine(body.fullName, 100),
      companyName: cleanSingleLine(body.companyName, 120),
      email: cleanSingleLine(body.email, 150),
      phone: cleanSingleLine(body.phone, 32),
      serviceType: cleanSingleLine(body.serviceType, 60),
      origin: cleanSingleLine(body.origin, 120),
      destination: cleanSingleLine(body.destination, 120),
      cargoWeight: cleanSingleLine(body.cargoWeight, 80),
      cargoDimensions: cleanSingleLine(body.cargoDimensions, 80),
      additionalDetails: cleanMultiLine(body.additionalDetails, 1200),
      language: cleanSingleLine(body.language || 'tr', 5),
    };

    if (!data.fullName || !data.email || !data.serviceType) {
      sendJson(req, res, 400, {
        ok: false,
        error: 'missing_required_fields',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
      sendJson(req, res, 400, {
        ok: false,
        error: 'invalid_email',
      });
      return;
    }

    // 3. Link-spam guard (bots commonly dump spam links into form fields)
    const combinedText = `${data.fullName} ${data.companyName} ${data.origin} ${data.destination} ${data.additionalDetails}`;
    if (countUrls(combinedText) > 2) {
      sendJson(req, res, 400, { ok: false, error: 'bot_blocked' });
      return;
    }

    // 4. Silent 1-minute cooldown & hourly caps (per IP, per email, and global flood guard)
    const now = Date.now();
    const clientIp = getClientIp(req);
    const normalizedEmail = data.email.toLowerCase();

    const ipHistory = (ipSubmissions.get(clientIp) || []).filter(
      (ts) => now - ts < HOURLY_WINDOW_MS
    );
    const emailHistory = (emailSubmissions.get(normalizedEmail) || []).filter(
      (ts) => now - ts < HOURLY_WINDOW_MS
    );
    globalSubmissions = globalSubmissions.filter((ts) => now - ts < HOURLY_WINDOW_MS);

    if (
      (ipHistory.length > 0 && now - ipHistory[ipHistory.length - 1] < COOLDOWN_MS) ||
      (emailHistory.length > 0 && now - emailHistory[emailHistory.length - 1] < COOLDOWN_MS)
    ) {
      sendJson(req, res, 429, { ok: false, error: 'cooldown' });
      return;
    }

    if (
      ipHistory.length >= MAX_PER_HOUR_PER_ENTITY ||
      emailHistory.length >= MAX_PER_HOUR_PER_ENTITY ||
      globalSubmissions.length >= GLOBAL_MAX_PER_HOUR
    ) {
      sendJson(req, res, 429, { ok: false, error: 'rate_limited' });
      return;
    }

    // 5. Duplicate payload suppression (15 minutes)
    const fingerprint = [
      normalizedEmail,
      data.serviceType.toLowerCase(),
      data.origin.toLowerCase(),
      data.destination.toLowerCase(),
      data.cargoWeight.toLowerCase(),
      data.additionalDetails.toLowerCase(),
    ].join('|');

    const lastSame = recentFingerprints.get(fingerprint);
    if (lastSame && now - lastSame < DUPLICATE_WINDOW_MS) {
      sendJson(req, res, 429, { ok: false, error: 'duplicate' });
      return;
    }

    // Consume single-use challenge before sending
    usedChallenges.set(body.challenge, now);

    try {
      const timestamp = new Intl.DateTimeFormat('tr-TR', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Europe/Istanbul',
      }).format(new Date());

      const { subject, text, html } = buildEmailContent(data, { timestamp });

      const info = await transporter.sendMail({
        from: `"OVAL GLOBAL Web Teklif" <${SMTP_FROM}>`,
        to: SMTP_TO,
        replyTo: `"${data.fullName.replace(/"/g, '')}" <${data.email}>`,
        subject,
        text,
        html,
      });

      ipHistory.push(now);
      emailHistory.push(now);
      globalSubmissions.push(now);
      ipSubmissions.set(clientIp, ipHistory);
      emailSubmissions.set(normalizedEmail, emailHistory);
      recentFingerprints.set(fingerprint, now);

      console.log(`[SMTP] Quote email sent (${info.messageId}) for ${data.serviceType}`);
      sendJson(req, res, 200, { ok: true, messageId: info.messageId });
    } catch (err) {
      console.error('[SMTP] Failed to send quote email:', err?.message || err);
      sendJson(req, res, 502, {
        ok: false,
        error: 'smtp_send_failed',
      });
    }
    return;
  }

  // In production, also serve the built Vite frontend from dist/
  if (req.method === 'GET' || req.method === 'HEAD') {
    serveStaticIfBuilt(req, res, pathname);
    return;
  }

  sendJson(req, res, 404, { ok: false, error: 'not_found' });
});

server.listen(PORT, () => {
  console.log(`[OVAL SMTP Server] Listening on http://localhost:${PORT}`);
  if (transporter) {
    transporter
      .verify()
      .then(() => {
        console.log(
          `[OVAL SMTP Server] SMTP connection verified (${SMTP_HOST}:${SMTP_PORT} -> ${SMTP_TO})`
        );
      })
      .catch((err) => {
        console.error('[OVAL SMTP Server] SMTP verify failed:', err?.message || err);
      });
  } else {
    console.warn('[OVAL SMTP Server] SMTP credentials missing in .env');
  }
});

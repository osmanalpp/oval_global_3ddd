import 'dotenv/config';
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
const CORS_ORIGINS = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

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

// --- Server-side anti-spam & rate limiting (in-memory, zero external DB required) ---
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const IP_COOLDOWN_MS = 30 * 1000; // 30 seconds between submissions per IP
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_BODY_BYTES = 32 * 1024; // 32 KB

const ipSubmissions = new Map(); // ip -> number[]
const recentFingerprints = new Map(); // fingerprint -> timestamp

function pruneOldEntries() {
  const now = Date.now();
  for (const [ip, times] of ipSubmissions.entries()) {
    const fresh = times.filter((ts) => now - ts < RATE_WINDOW_MS);
    if (fresh.length === 0) ipSubmissions.delete(ip);
    else ipSubmissions.set(ip, fresh);
  }
  for (const [fp, ts] of recentFingerprints.entries()) {
    if (now - ts > DUPLICATE_WINDOW_MS) recentFingerprints.delete(fp);
  }
}

setInterval(pruneOldEntries, 5 * 60 * 1000).unref();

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
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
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
  'Container Services': 'Konteyner Hizmetleri (20\' / 40\' / HC / Reefer)',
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
      to: SMTP_TO,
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

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const code = err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      sendJson(req, res, code, { ok: false, error: err.message.toLowerCase() });
      return;
    }

    // Honeypot anti-bot trap
    if (body.company_website && String(body.company_website).trim().length > 0) {
      sendJson(req, res, 400, { ok: false, error: 'spam_detected' });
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
        message: 'Ad Soyad, E-posta ve Hizmet Türü zorunludur.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
      sendJson(req, res, 400, {
        ok: false,
        error: 'invalid_email',
        message: 'Geçersiz e-posta adresi.',
      });
      return;
    }

    // Server-side rate limiting & duplicate suppression
    const now = Date.now();
    const clientIp = getClientIp(req);
    const history = (ipSubmissions.get(clientIp) || []).filter(
      (ts) => now - ts < RATE_WINDOW_MS
    );

    if (history.length > 0) {
      const elapsed = now - history[history.length - 1];
      if (elapsed < IP_COOLDOWN_MS) {
        const retryAfter = Math.ceil((IP_COOLDOWN_MS - elapsed) / 1000);
        sendJson(req, res, 429, {
          ok: false,
          error: 'cooldown',
          retryAfterSeconds: retryAfter,
        });
        return;
      }
    }

    if (history.length >= MAX_REQUESTS_PER_WINDOW) {
      sendJson(req, res, 429, {
        ok: false,
        error: 'rate_limited',
      });
      return;
    }

    const fingerprint = [
      data.email.toLowerCase(),
      data.serviceType.toLowerCase(),
      data.origin.toLowerCase(),
      data.destination.toLowerCase(),
      data.cargoWeight.toLowerCase(),
      data.additionalDetails.toLowerCase(),
    ].join('|');

    const lastSame = recentFingerprints.get(fingerprint);
    if (lastSame && now - lastSame < DUPLICATE_WINDOW_MS) {
      sendJson(req, res, 429, {
        ok: false,
        error: 'duplicate',
      });
      return;
    }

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

      history.push(now);
      ipSubmissions.set(clientIp, history);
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
        console.log(`[OVAL SMTP Server] SMTP connection verified (${SMTP_HOST}:${SMTP_PORT} -> ${SMTP_TO})`);
      })
      .catch((err) => {
        console.error('[OVAL SMTP Server] SMTP verify failed:', err?.message || err);
      });
  } else {
    console.warn('[OVAL SMTP Server] SMTP credentials missing in .env');
  }
});

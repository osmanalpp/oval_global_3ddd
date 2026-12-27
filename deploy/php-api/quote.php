<?php
declare(strict_types=1);

$cfg = require __DIR__ . '/config.php';
require_once __DIR__ . '/security.php';
require_once __DIR__ . '/smtp.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($method !== 'POST') {
    oval_send_json(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

// Optional origin check
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = $cfg['allowed_origins'] ?? [];
if ($origin !== '' && $allowedOrigins !== [] && !in_array($origin, $allowedOrigins, true)) {
    oval_send_json(403, ['ok' => false, 'error' => 'forbidden_origin']);
}

$rawBody = file_get_contents('php://input');
if (!is_string($rawBody) || strlen($rawBody) > 32768) {
    oval_send_json(413, ['ok' => false, 'error' => 'payload_too_large']);
}

$body = json_decode($rawBody, true);
if (!is_array($body)) {
    oval_send_json(400, ['ok' => false, 'error' => 'invalid_json']);
}

// 1. Dual invisible honeypot anti-bot trap
if (
    trim((string)($body['company_website'] ?? '')) !== '' ||
    trim((string)($body['fax_number'] ?? '')) !== ''
) {
    oval_send_json(400, ['ok' => false, 'error' => 'bot_blocked']);
}

// 1b. Cloudflare Turnstile server-side verification (active whenever turnstile_secret_key is set)
$turnstileSecret = trim((string)($cfg['turnstile_secret_key'] ?? ''));
if ($turnstileSecret !== '') {
    $turnstileToken = trim((string)($body['turnstileToken'] ?? ''));
    if ($turnstileToken === '') {
        oval_send_json(400, ['ok' => false, 'error' => 'turnstile_required']);
    }

    $postFields = http_build_query([
        'secret' => $turnstileSecret,
        'response' => $turnstileToken,
        'remoteip' => oval_client_ip(),
    ]);

    $verifyRaw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $postFields,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
        ]);
        $verifyRaw = curl_exec($ch);
        curl_close($ch);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $postFields,
                'timeout' => 10,
            ],
        ]);
        $verifyRaw = @file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $ctx);
    }

    $verifyJson = is_string($verifyRaw) ? json_decode($verifyRaw, true) : null;
    if (!is_array($verifyJson) || empty($verifyJson['success'])) {
        oval_send_json(400, ['ok' => false, 'error' => 'turnstile_failed']);
    }
}

// 2. Verify signed HMAC challenge, min human fill time (3s), expiry, and SHA-256 Proof-of-Work
$challenge = (string)($body['challenge'] ?? '');
$issuedAt = (int)($body['issuedAt'] ?? 0);
$difficulty = (int)($body['difficulty'] ?? 0);
$sig = (string)($body['sig'] ?? '');
$powNonce = (string)($body['powNonce'] ?? '');
$expectedDifficulty = (int)($cfg['pow_difficulty'] ?? 3);

if (
    strlen($challenge) < 16 ||
    strlen($challenge) > 128 ||
    $difficulty !== $expectedDifficulty ||
    $powNonce === '' ||
    strlen($powNonce) > 32
) {
    oval_send_json(400, ['ok' => false, 'error' => 'bot_blocked']);
}

$expectedSig = oval_sign_challenge((string)$cfg['challenge_secret'], $challenge, $issuedAt, $difficulty);
if (!hash_equals($expectedSig, $sig)) {
    oval_send_json(400, ['ok' => false, 'error' => 'bot_blocked']);
}

$nowMs = (int)round(microtime(true) * 1000);
$ageMs = $nowMs - $issuedAt;
if ($ageMs < (int)($cfg['challenge_min_age_ms'] ?? 3000)) {
    oval_send_json(400, ['ok' => false, 'error' => 'bot_blocked']);
}
if ($ageMs > (int)($cfg['challenge_max_age_ms'] ?? 1800000)) {
    oval_send_json(400, ['ok' => false, 'error' => 'challenge_expired']);
}

$powHash = hash('sha256', "{$challenge}:{$powNonce}");
if (!str_starts_with($powHash, str_repeat('0', $difficulty))) {
    oval_send_json(400, ['ok' => false, 'error' => 'bot_blocked']);
}

// 3. Sanitize & validate required fields
$data = [
    'fullName' => oval_clean_single($body['fullName'] ?? '', 100),
    'companyName' => oval_clean_single($body['companyName'] ?? '', 120),
    'email' => oval_clean_single($body['email'] ?? '', 150),
    'phone' => oval_clean_single($body['phone'] ?? '', 32),
    'serviceType' => oval_clean_single($body['serviceType'] ?? '', 60),
    'origin' => oval_clean_single($body['origin'] ?? '', 120),
    'destination' => oval_clean_single($body['destination'] ?? '', 120),
    'cargoWeight' => oval_clean_single($body['cargoWeight'] ?? '', 80),
    'cargoDimensions' => oval_clean_single($body['cargoDimensions'] ?? '', 80),
    'additionalDetails' => oval_clean_multi($body['additionalDetails'] ?? '', 1200),
    'language' => oval_clean_single($body['language'] ?? 'tr', 5),
];

if ($data['fullName'] === '' || $data['email'] === '' || $data['serviceType'] === '') {
    oval_send_json(400, ['ok' => false, 'error' => 'missing_required_fields']);
}
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    oval_send_json(400, ['ok' => false, 'error' => 'invalid_email']);
}

// 4. Link-spam guard
$combinedText = "{$data['fullName']} {$data['companyName']} {$data['origin']} {$data['destination']} {$data['additionalDetails']}";
if (oval_count_urls($combinedText) > 2) {
    oval_send_json(400, ['ok' => false, 'error' => 'bot_blocked']);
}

// 5. Silent 1-minute cooldown, hourly caps, duplicate lock & single-use challenge check
$clientIp = oval_client_ip();
$normEmail = mb_strtolower($data['email'], 'UTF-8');
$fingerprint = hash('sha256', implode('|', [
    $normEmail,
    mb_strtolower($data['serviceType'], 'UTF-8'),
    mb_strtolower($data['origin'], 'UTF-8'),
    mb_strtolower($data['destination'], 'UTF-8'),
    mb_strtolower($data['cargoWeight'], 'UTF-8'),
    mb_strtolower($data['additionalDetails'], 'UTF-8'),
]));

$cooldownSec = (int)($cfg['cooldown_sec'] ?? 60);
$maxPerHour = (int)($cfg['max_per_hour_entity'] ?? 3);
$globalMax = (int)($cfg['global_max_per_hour'] ?? 30);
$dupWindow = (int)($cfg['duplicate_window_sec'] ?? 900);

$guardResult = oval_with_guard_state(
    static function (array $state) use ($challenge, $clientIp, $normEmail, $fingerprint, $cooldownSec, $maxPerHour, $globalMax, $dupWindow): array {
        $now = time();

        if (isset($state['used_challenges'][$challenge])) {
            return ['state' => $state, 'result' => ['ok' => false, 'status' => 400, 'error' => 'bot_blocked']];
        }

        $ipHist = $state['ips'][$clientIp] ?? [];
        $emailHist = $state['emails'][$normEmail] ?? [];
        $globalHist = $state['global'] ?? [];

        if (
            ($ipHist !== [] && ($now - end($ipHist)) < $cooldownSec) ||
            ($emailHist !== [] && ($now - end($emailHist)) < $cooldownSec)
        ) {
            return ['state' => $state, 'result' => ['ok' => false, 'status' => 429, 'error' => 'cooldown']];
        }

        if (
            count($ipHist) >= $maxPerHour ||
            count($emailHist) >= $maxPerHour ||
            count($globalHist) >= $globalMax
        ) {
            return ['state' => $state, 'result' => ['ok' => false, 'status' => 429, 'error' => 'rate_limited']];
        }

        if (isset($state['fingerprints'][$fingerprint]) && ($now - (int)$state['fingerprints'][$fingerprint]) < $dupWindow) {
            return ['state' => $state, 'result' => ['ok' => false, 'status' => 429, 'error' => 'duplicate']];
        }

        // Reserve challenge as consumed
        $state['used_challenges'][$challenge] = $now;
        return ['state' => $state, 'result' => ['ok' => true]];
    }
);

if (!$guardResult['ok']) {
    oval_send_json((int)$guardResult['status'], ['ok' => false, 'error' => $guardResult['error']]);
}

// 6. Build corporate HTML + plain-text email
$serviceLabels = [
    'Air Freight' => 'Uluslararası Hava Kargo',
    'Ocean Freight' => 'Denizyolu Taşımacılığı (FCL / LCL)',
    'Road Freight' => 'Karayolu Taşımacılığı (FTL / LTL)',
    'Container Services' => "Konteyner Hizmetleri (20' / 40' / HC / Reefer)",
    'Warehousing' => 'Depolama ve Dağıtım',
    'Other Logistics Services' => 'Diğer Lojistik Hizmetleri',
];
$serviceLabel = $serviceLabels[$data['serviceType']] ?? $data['serviceType'];

if ($data['origin'] !== '' && $data['destination'] !== '') {
    $route = "{$data['origin']} -> {$data['destination']}";
} else {
    $route = $data['origin'] !== '' ? $data['origin'] : ($data['destination'] !== '' ? $data['destination'] : 'Belirtilmedi');
}

$tz = new DateTimeZone('Europe/Istanbul');
$timestamp = (new DateTimeImmutable('now', $tz))->format('d.m.Y H:i');
$langUpper = strtoupper($data['language'] ?: 'TR');

$rows = [
    ['Ad Soyad', $data['fullName']],
    ['E-posta', $data['email']],
    ['Firma Adı', $data['companyName'] !== '' ? $data['companyName'] : '—'],
    ['Telefon', $data['phone'] !== '' ? $data['phone'] : '—'],
    ['Hizmet Türü', $serviceLabel],
    ['Güzergâh (Çıkış → Varış)', $route],
    ['Yük Ağırlığı', $data['cargoWeight'] !== '' ? $data['cargoWeight'] : '—'],
    ['Yük Ölçüleri / Hacim', $data['cargoDimensions'] !== '' ? $data['cargoDimensions'] : '—'],
    ['Ek Detaylar', $data['additionalDetails'] !== '' ? $data['additionalDetails'] : '—'],
];

$textLines = [
    'OVAL GLOBAL LOJİSTİK — YENİ WEB TEKLİF TALEBİ',
    '==============================================',
];
foreach ($rows as [$lbl, $val]) {
    $textLines[] = "{$lbl}: {$val}";
}
$textLines[] = '----------------------------------------------';
$textLines[] = "Gönderim Zamanı: {$timestamp} (TR)";
$textLines[] = "Dil: {$langUpper}";
$textBody = implode("\n", $textLines);

$esc = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$rowsHtml = '';
foreach ($rows as [$lbl, $val]) {
    $rowsHtml .= '<tr>'
        . '<td style="padding:11px 14px;border-bottom:1px solid #E2E8F0;width:36%;font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.04em;vertical-align:top;">' . $esc($lbl) . '</td>'
        . '<td style="padding:11px 14px;border-bottom:1px solid #E2E8F0;font-size:14px;color:#002B5B;font-weight:600;white-space:pre-wrap;vertical-align:top;">' . $esc($val) . '</td>'
        . '</tr>';
}

$htmlBody = '<!doctype html><html lang="tr"><body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Arial,sans-serif;color:#002B5B;">'
    . '<div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;">'
    . '<div style="background:#002B5B;padding:24px 28px;color:#FFFFFF;">'
    . '<div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#38BDF8;font-weight:700;">OVAL GLOBAL LOJİSTİK · WEB TEKLİF TALEBİ</div>'
    . '<h1 style="margin:8px 0 0;font-size:22px;line-height:1.25;font-weight:700;color:#FFFFFF;">' . $esc($serviceLabel) . '</h1>'
    . '<p style="margin:6px 0 0;font-size:13px;color:#CBD5E1;">' . $esc($data['fullName']) . ' &lt;' . $esc($data['email']) . '&gt;</p>'
    . '</div>'
    . '<div style="padding:20px 28px 24px;">'
    . '<table role="presentation" style="width:100%;border-collapse:collapse;">' . $rowsHtml . '</table>'
    . '<div style="margin-top:20px;padding:12px 14px;background:#F8FAFC;border-left:3px solid #0057FF;font-size:12px;color:#475569;">'
    . 'Bu mesaja doğrudan <strong>Yanıtla (Reply)</strong> yaptığınızda yanıtınız otomatik olarak müşterinin e-posta adresine (<strong>' . $esc($data['email']) . '</strong>) gider.'
    . '</div>'
    . '<p style="margin:14px 0 0;font-size:11px;color:#94A3B8;">Gönderim: ' . $esc($timestamp) . ' (TR) · Dil: ' . $esc($langUpper) . '</p>'
    . '</div></div></body></html>';

try {
    oval_send_smtp_mail($cfg, [
        'subject' => "[OVAL GLOBAL Teklif] {$serviceLabel} — {$data['fullName']}",
        'text' => $textBody,
        'html' => $htmlBody,
        'reply_email' => $data['email'],
        'reply_name' => $data['fullName'],
    ]);

    // Record successful send for silent 1-min cooldown & hourly guard
    oval_with_guard_state(
        static function (array $state) use ($clientIp, $normEmail, $fingerprint): array {
            $now = time();
            $state['ips'][$clientIp][] = $now;
            $state['emails'][$normEmail][] = $now;
            $state['global'][] = $now;
            $state['fingerprints'][$fingerprint] = $now;
            return ['state' => $state, 'result' => true];
        }
    );

    oval_send_json(200, ['ok' => true]);
} catch (Throwable $e) {
    error_log('[OVAL SMTP] ' . $e->getMessage());
    oval_send_json(502, ['ok' => false, 'error' => 'smtp_send_failed']);
}

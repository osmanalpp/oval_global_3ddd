<?php
declare(strict_types=1);

$cfg = require __DIR__ . '/config.php';
require_once __DIR__ . '/security.php';

$turnstileConfigured = trim((string)($cfg['turnstile_secret_key'] ?? '')) !== '';

oval_send_json(200, [
    'ok' => true,
    'runtime' => 'php-' . PHP_VERSION,
    'smtpConfigured' => !empty($cfg['smtp_host']) && !empty($cfg['smtp_user']) && !empty($cfg['smtp_pass']),
    'turnstileConfigured' => $turnstileConfigured,
    'antiBot' => $turnstileConfigured
        ? 'cloudflare-turnstile+pow+cooldown'
        : 'self-hosted-pow-and-cooldown',
    'cooldownSeconds' => (int)($cfg['cooldown_sec'] ?? 60),
    'to' => (string)($cfg['smtp_to'] ?? 'info@ovalglobal.com.tr'),
]);

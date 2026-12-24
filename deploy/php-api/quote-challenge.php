<?php
declare(strict_types=1);

$cfg = require __DIR__ . '/config.php';
require_once __DIR__ . '/security.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    oval_send_json(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

$challenge = bin2hex(random_bytes(16));
$issuedAt = (int)round(microtime(true) * 1000);
$difficulty = (int)($cfg['pow_difficulty'] ?? 3);
$sig = oval_sign_challenge((string)$cfg['challenge_secret'], $challenge, $issuedAt, $difficulty);

oval_send_json(200, [
    'ok' => true,
    'challenge' => $challenge,
    'issuedAt' => $issuedAt,
    'difficulty' => $difficulty,
    'sig' => $sig,
]);

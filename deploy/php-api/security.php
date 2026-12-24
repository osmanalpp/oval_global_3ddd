<?php
declare(strict_types=1);

/**
 * Self-hosted anti-bot, HMAC-SHA256 single-use challenge, PoW verification,
 * silent 1-minute cooldown, and flood protection for OVAL GLOBAL Quote API.
 */

function oval_send_json(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function oval_client_ip(): string
{
    $candidates = [
        $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '',
        $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '',
        $_SERVER['REMOTE_ADDR'] ?? 'unknown',
    ];
    foreach ($candidates as $raw) {
        if ($raw === '') {
            continue;
        }
        $first = trim(explode(',', $raw)[0]);
        if ($first !== '') {
            return $first;
        }
    }
    return 'unknown';
}

function oval_clean_single(mixed $value, int $maxLen): string
{
    $str = preg_replace('/[\r\n\x00-\x1F\x7F]+/u', ' ', (string)($value ?? '')) ?? '';
    $str = preg_replace('/\s+/u', ' ', $str) ?? '';
    $str = trim($str);
    return mb_substr($str, 0, $maxLen, 'UTF-8');
}

function oval_clean_multi(mixed $value, int $maxLen): string
{
    $str = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', (string)($value ?? '')) ?? '';
    $str = trim($str);
    return mb_substr($str, 0, $maxLen, 'UTF-8');
}

function oval_count_urls(string $text): int
{
    if (preg_match_all('/(?:https?:\/\/|www\.)\S+/i', $text, $m)) {
        return count($m[0]);
    }
    return 0;
}

function oval_sign_challenge(string $secret, string $challenge, int $issuedAtMs, int $difficulty): string
{
    return hash_hmac('sha256', "{$challenge}.{$issuedAtMs}.{$difficulty}", $secret);
}

function oval_storage_path(): string
{
    $dir = __DIR__ . '/storage';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }
    $ht = $dir . '/.htaccess';
    if (!is_file($ht)) {
        @file_put_contents($ht, "Require all denied\nDeny from all\n");
    }
    return $dir . '/guard_state.json';
}

/**
 * Atomic file-locked read/modify/write for rate-limit & single-use challenge state.
 * @param callable(array): array{state: array, result: mixed} $callback
 */
function oval_with_guard_state(callable $callback): mixed
{
    $path = oval_storage_path();
    $fp = @fopen($path, 'c+');
    if (!$fp) {
        // Fallback if filesystem is read-only: run without persistence rather than crashing
        $out = $callback([
            'ips' => [],
            'emails' => [],
            'fingerprints' => [],
            'used_challenges' => [],
            'global' => [],
        ]);
        return $out['result'];
    }

    try {
        flock($fp, LOCK_EX);
        rewind($fp);
        $raw = stream_get_contents($fp);
        $state = is_string($raw) && $raw !== '' ? json_decode($raw, true) : null;
        if (!is_array($state)) {
            $state = [
                'ips' => [],
                'emails' => [],
                'fingerprints' => [],
                'used_challenges' => [],
                'global' => [],
            ];
        }

        $now = time();
        // Prune stale records
        foreach (['ips', 'emails'] as $bucket) {
            $clean = [];
            foreach (($state[$bucket] ?? []) as $key => $times) {
                if (!is_array($times)) {
                    continue;
                }
                $fresh = array_values(array_filter($times, static fn($ts) => is_int($ts) && ($now - $ts) < 3600));
                if ($fresh !== []) {
                    $clean[$key] = $fresh;
                }
            }
            $state[$bucket] = $clean;
        }
        $state['fingerprints'] = array_filter(
            $state['fingerprints'] ?? [],
            static fn($ts) => is_int($ts) && ($now - $ts) < 1200
        );
        $state['used_challenges'] = array_filter(
            $state['used_challenges'] ?? [],
            static fn($ts) => is_int($ts) && ($now - $ts) < 2400
        );
        $state['global'] = array_values(array_filter(
            $state['global'] ?? [],
            static fn($ts) => is_int($ts) && ($now - $ts) < 3600
        ));

        $out = $callback($state);
        $newState = $out['state'];

        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($newState, JSON_UNESCAPED_UNICODE));
        fflush($fp);
        flock($fp, LOCK_UN);
        fclose($fp);

        return $out['result'];
    } catch (Throwable $e) {
        @flock($fp, LOCK_UN);
        @fclose($fp);
        throw $e;
    }
}

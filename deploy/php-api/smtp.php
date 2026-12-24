<?php
declare(strict_types=1);

/**
 * Zero-dependency RFC-compliant SSL/TLS SMTP client for PHP 8.x.
 * Connects directly to mail.kurumsaleposta.com:465 using AUTH LOGIN.
 */

function oval_smtp_read($socket): string
{
    $response = '';
    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        // Multi-line SMTP responses have a hyphen after the 3-digit code (e.g. "250-...")
        if (strlen($line) < 4 || $line[3] === ' ') {
            break;
        }
    }
    return $response;
}

function oval_smtp_cmd($socket, string $command, array $expectedCodes): string
{
    fwrite($socket, $command . "\r\n");
    $resp = oval_smtp_read($socket);
    $code = (int)substr($resp, 0, 3);
    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('SMTP error (' . $code . '): ' . trim($resp));
    }
    return $resp;
}

function oval_mime_header_utf8(string $value): string
{
    $clean = preg_replace('/[\r\n]+/', ' ', trim($value)) ?? '';
    return '=?UTF-8?B?' . base64_encode($clean) . '?=';
}

function oval_send_smtp_mail(array $cfg, array $mail): void
{
    $host = (string)$cfg['smtp_host'];
    $port = (int)$cfg['smtp_port'];
    $secure = (bool)$cfg['smtp_secure'];
    $user = (string)$cfg['smtp_user'];
    $pass = (string)$cfg['smtp_pass'];
    $from = (string)$cfg['smtp_from'];
    $fromName = (string)($cfg['smtp_from_name'] ?? 'OVAL GLOBAL Web Teklif');
    $to = (string)$cfg['smtp_to'];

    $remote = ($secure ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $context = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false,
        ],
    ]);

    $errno = 0;
    $errstr = '';
    $socket = @stream_socket_client($remote, $errno, $errstr, 12, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        throw new RuntimeException("SMTP connection failed ({$errno}): {$errstr}");
    }

    stream_set_timeout($socket, 15);

    try {
        $greeting = oval_smtp_read($socket);
        if ((int)substr($greeting, 0, 3) !== 220) {
            throw new RuntimeException('Unexpected SMTP greeting: ' . trim($greeting));
        }

        $ehloHost = preg_replace('/[^a-zA-Z0-9.-]/', '', $_SERVER['HTTP_HOST'] ?? 'ovalglobal.com.tr') ?: 'ovalglobal.com.tr';
        oval_smtp_cmd($socket, "EHLO {$ehloHost}", [250]);

        if (!$secure) {
            oval_smtp_cmd($socket, 'STARTTLS', [220]);
            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Failed to enable STARTTLS');
            }
            oval_smtp_cmd($socket, "EHLO {$ehloHost}", [250]);
        }

        oval_smtp_cmd($socket, 'AUTH LOGIN', [334]);
        oval_smtp_cmd($socket, base64_encode($user), [334]);
        oval_smtp_cmd($socket, base64_encode($pass), [235]);

        oval_smtp_cmd($socket, "MAIL FROM:<{$from}>", [250]);
        oval_smtp_cmd($socket, "RCPT TO:<{$to}>", [250, 251]);
        oval_smtp_cmd($socket, 'DATA', [354]);

        $boundary = 'oval_' . bin2hex(random_bytes(12));
        $messageId = '<' . bin2hex(random_bytes(12)) . '@ovalglobal.com.tr>';
        $dateHeader = gmdate('D, d M Y H:i:s +0000');
        $replyEmail = preg_replace('/[\r\n<>]+/', '', (string)$mail['reply_email']) ?? '';
        $replyName = oval_mime_header_utf8((string)$mail['reply_name']);

        $headers = [
            'Date: ' . $dateHeader,
            'Message-ID: ' . $messageId,
            'From: ' . oval_mime_header_utf8($fromName) . " <{$from}>",
            'To: <' . $to . '>',
            'Reply-To: ' . $replyName . " <{$replyEmail}>",
            'Subject: ' . oval_mime_header_utf8((string)$mail['subject']),
            'MIME-Version: 1.0',
            'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        ];

        $textChunk = chunk_split(base64_encode((string)$mail['text']));
        $htmlChunk = chunk_split(base64_encode((string)$mail['html']));

        $body =
            "--{$boundary}\r\n" .
            "Content-Type: text/plain; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: base64\r\n\r\n" .
            $textChunk . "\r\n" .
            "--{$boundary}\r\n" .
            "Content-Type: text/html; charset=UTF-8\r\n" .
            "Content-Transfer-Encoding: base64\r\n\r\n" .
            $htmlChunk . "\r\n" .
            "--{$boundary}--\r\n";

        $rawMessage = implode("\r\n", $headers) . "\r\n\r\n" . $body;
        // Dot-stuffing per RFC 5321
        $rawMessage = preg_replace('/^\./m', '..', $rawMessage) ?? $rawMessage;

        fwrite($socket, $rawMessage . "\r\n.\r\n");
        $dataResp = oval_smtp_read($socket);
        if ((int)substr($dataResp, 0, 3) !== 250) {
            throw new RuntimeException('SMTP DATA rejected: ' . trim($dataResp));
        }

        @fwrite($socket, "QUIT\r\n");
    } finally {
        fclose($socket);
    }
}

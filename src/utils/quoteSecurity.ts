/**
 * Client-side anti-spam, rate-limiting, duplicate detection, and input
 * sanitization utilities for the OVAL GLOBAL quote request form.
 *
 * NOTE: Client-side controls deter casual abuse, accidental double clicks,
 * and basic automated scripts. Always mirror rate limits, CAPTCHA/Turnstile
 * verification, and schema validation on the backend API in production.
 */

export const QUOTE_COOLDOWN_MS = 60 * 1000; // Silent 1-minute cooldown between requests
export const QUOTE_WINDOW_MS = 60 * 60 * 1000; // 1 hour rolling window
export const QUOTE_MAX_PER_HOUR = 3; // Max 3 quote submissions per hour
export const QUOTE_DUPLICATE_WINDOW_MS = 15 * 60 * 1000; // 15 min duplicate lock
export const QUOTE_MIN_FILL_MS = 3000; // 3s minimum human interaction time

const STORAGE_KEY = 'oval-global-quote-guard-v1';

interface StoredSubmission {
  timestamp: number;
  emailHash: string;
  payloadHash: string;
}

export type SecurityCheckResult =
  | { allowed: true }
  | {
      allowed: false;
      reason: 'honeypot' | 'tooFast' | 'cooldown' | 'hourlyLimit' | 'duplicate';
      retryAfterSeconds?: number;
    };

/**
 * Strip HTML angle brackets & control characters while preserving printable text.
 */
export function sanitizeField(value: string, maxLength: number, allowNewlines = false): string {
  const cleaned = allowNewlines
    ? value.replace(/[<>]/g, '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    : value.replace(/[<>]/g, '').replace(/[\x00-\x1F\x7F]/g, ' ');
  return cleaned.trim().slice(0, maxLength);
}

/**
 * Lightweight deterministic non-cryptographic hash for privacy-preserving
 * local duplicate/email comparison (avoids storing raw emails in localStorage).
 */
function quickHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function readHistory(): StoredSubmission[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cutoff = Date.now() - QUOTE_WINDOW_MS;
    return parsed.filter(
      (item): item is StoredSubmission =>
        item &&
        typeof item.timestamp === 'number' &&
        typeof item.emailHash === 'string' &&
        typeof item.payloadHash === 'string' &&
        item.timestamp >= cutoff
    );
  } catch {
    return [];
  }
}

function writeHistory(entries: StoredSubmission[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-20)));
  } catch {
    // Ignore storage quota or private browsing restrictions gracefully
  }
}

export function buildPayloadFingerprint(parts: {
  email: string;
  serviceType: string;
  origin: string;
  destination: string;
  cargoWeight: string;
  additionalDetails: string;
}): string {
  const normalized = [
    parts.email.trim().toLowerCase(),
    parts.serviceType.trim().toLowerCase(),
    parts.origin.trim().toLowerCase(),
    parts.destination.trim().toLowerCase(),
    parts.cargoWeight.trim().toLowerCase(),
    parts.additionalDetails.trim().toLowerCase(),
  ].join('|');
  return quickHash(normalized);
}

export function getRemainingCooldownSeconds(): number {
  const history = readHistory();
  if (history.length === 0) return 0;
  const latest = history[history.length - 1];
  const elapsed = Date.now() - latest.timestamp;
  if (elapsed >= QUOTE_COOLDOWN_MS) return 0;
  return Math.ceil((QUOTE_COOLDOWN_MS - elapsed) / 1000);
}

export function evaluateQuoteSecurity(params: {
  honeypotValue: string;
  mountedAtMs: number;
  email: string;
  payloadFingerprint: string;
}): SecurityCheckResult {
  if (params.honeypotValue.trim().length > 0) {
    return { allowed: false, reason: 'honeypot' };
  }

  const now = Date.now();
  if (now - params.mountedAtMs < QUOTE_MIN_FILL_MS) {
    return { allowed: false, reason: 'tooFast' };
  }

  const history = readHistory();
  const emailHash = quickHash(params.email.trim().toLowerCase());

  if (history.length > 0) {
    const latest = history[history.length - 1];
    const elapsed = now - latest.timestamp;
    if (elapsed < QUOTE_COOLDOWN_MS) {
      return {
        allowed: false,
        reason: 'cooldown',
        retryAfterSeconds: Math.ceil((QUOTE_COOLDOWN_MS - elapsed) / 1000),
      };
    }
  }

  // Rolling 1-hour limit (per browser OR per email address)
  const emailCount = history.filter((entry) => entry.emailHash === emailHash).length;
  if (history.length >= QUOTE_MAX_PER_HOUR || emailCount >= QUOTE_MAX_PER_HOUR) {
    const oldest = history[0];
    const retryMs = oldest ? Math.max(60_000, QUOTE_WINDOW_MS - (now - oldest.timestamp)) : QUOTE_WINDOW_MS;
    return {
      allowed: false,
      reason: 'hourlyLimit',
      retryAfterSeconds: Math.ceil(retryMs / 1000),
    };
  }

  // Duplicate payload check within 15 minutes
  const duplicateCutoff = now - QUOTE_DUPLICATE_WINDOW_MS;
  const isDuplicate = history.some(
    (entry) =>
      entry.timestamp >= duplicateCutoff && entry.payloadHash === params.payloadFingerprint
  );
  if (isDuplicate) {
    return { allowed: false, reason: 'duplicate' };
  }

  return { allowed: true };
}

export function recordQuoteSubmission(email: string, payloadFingerprint: string): void {
  const history = readHistory();
  history.push({
    timestamp: Date.now(),
    emailHash: quickHash(email.trim().toLowerCase()),
    payloadHash: payloadFingerprint,
  });
  writeHistory(history);
}

/**
 * Pure-JS SHA-256 fallback used only if Web Crypto API is unavailable (e.g. non-localhost HTTP).
 */
function sha256FallbackHex(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;
  const hash: number[] = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const k: number[] = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  let str = ascii + '\x80';
  while ((str.length % 64) - 56) str += '\x00';
  for (let i = 0; i < str.length; i++) {
    const j = str.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const bytes = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256FallbackHex(input);
}

/**
 * Solves the lightweight invisible SHA-256 anti-bot proof-of-work challenge (~15-35ms).
 */
export async function solveProofOfWork(
  challenge: string,
  difficulty: number
): Promise<string> {
  const prefix = '0'.repeat(Math.max(1, difficulty));
  let nonce = 0;
  while (nonce < 250_000) {
    const hex = await sha256Hex(`${challenge}:${nonce}`);
    if (hex.startsWith(prefix)) {
      return String(nonce);
    }
    nonce += 1;
  }
  return String(nonce);
}

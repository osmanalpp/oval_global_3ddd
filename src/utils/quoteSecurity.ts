/**
 * Client-side anti-spam, rate-limiting, duplicate detection, and input
 * sanitization utilities for the OVAL GLOBAL quote request form.
 *
 * NOTE: Client-side controls deter casual abuse, accidental double clicks,
 * and basic automated scripts. Always mirror rate limits, CAPTCHA/Turnstile
 * verification, and schema validation on the backend API in production.
 */

export const QUOTE_COOLDOWN_MS = 60 * 1000; // 60 seconds between requests
export const QUOTE_WINDOW_MS = 60 * 60 * 1000; // 1 hour rolling window
export const QUOTE_MAX_PER_HOUR = 3; // Max 3 quote submissions per hour
export const QUOTE_DUPLICATE_WINDOW_MS = 15 * 60 * 1000; // 15 min duplicate lock
export const QUOTE_MIN_FILL_MS = 2000; // 2s minimum human interaction time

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

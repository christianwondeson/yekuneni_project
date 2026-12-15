import {
  defineEventHandler,
  getMethod,
  getRequestHeader,
  readBody,
  setResponseHeader,
  setResponseStatus,
} from "h3";

interface Bucket {
  hits: number[];
}

const buckets = new Map<string, Bucket>();
const AUTH_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const AUTH_MAX_HITS = 10;
const ADMIN_WRITE_WINDOW_MS = 60 * 1000; // 1 minute
const ADMIN_WRITE_MAX_HITS = 60;

function getClientIp(event: any): string {
  const fwd = getRequestHeader(event, "x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  const realIp = getRequestHeader(event, "x-real-ip");
  if (realIp) return realIp.trim();
  return event?.node?.req?.socket?.remoteAddress || "unknown";
}

function checkRateLimit(key: string, maxHits: number, windowMs: number): number | null {
  const now = Date.now();
  const cutoff = now - windowMs;
  const bucket = buckets.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((ts) => ts > cutoff);

  if (bucket.hits.length >= maxHits) {
    const oldest = bucket.hits[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, bucket);
    return retryAfterSec;
  }

  bucket.hits.push(now);
  buckets.set(key, bucket);

  // Bound map size in long-lived VPS processes (e.g. Hahu Cloud)
  if (buckets.size > 5000) {
    const firstKey = buckets.keys().next().value;
    if (firstKey) buckets.delete(firstKey);
  }
  return null;
}

export function isStrongPassword(password: string): boolean {
  if (password.length < 10) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[a-z]/.test(password)) return false;
  if (!/[0-9]/.test(password)) return false;
  if (!/[^A-Za-z0-9]/.test(password)) return false;
  return true;
}

export default defineEventHandler(async (event) => {
  const method = getMethod(event);
  if (method !== "POST") return;

  const urlPath = (event.url?.pathname ?? event.path ?? "").split("?")[0]!;
  const isAuthAttempt =
    urlPath === "/_agent-native/auth/login" ||
    urlPath === "/_agent-native/auth/register" ||
    urlPath === "/_agent-native/auth/ba/request-password-reset" ||
    urlPath === "/_agent-native/auth/ba/reset-password";

  const isAdminWrite = urlPath.startsWith("/_agent-native/actions/admin-");

  if (!isAuthAttempt && !isAdminWrite) return;

  const ip = getClientIp(event);
  const retryAfter = isAuthAttempt
    ? checkRateLimit(`auth:${ip}:${urlPath}`, AUTH_MAX_HITS, AUTH_WINDOW_MS)
    : checkRateLimit(`admin:${ip}`, ADMIN_WRITE_MAX_HITS, ADMIN_WRITE_WINDOW_MS);

  if (retryAfter !== null) {
    setResponseStatus(event, 429);
    setResponseHeader(event, "Retry-After", String(retryAfter));
    return {
      error: `Too many requests. Please wait ${retryAfter}s and try again.`,
    };
  }

  if (
    urlPath === "/_agent-native/auth/register" ||
    urlPath === "/_agent-native/auth/ba/reset-password"
  ) {
    const body = (await readBody(event).catch(() => null)) as Record<string, unknown> | null;
    const pw =
      urlPath === "/_agent-native/auth/ba/reset-password"
        ? body?.newPassword
        : body?.password;
    if (typeof pw !== "string" || !isStrongPassword(pw)) {
      setResponseStatus(event, 400);
      return {
        error:
          "Password must be at least 10 characters and include uppercase, lowercase, a number, and a symbol.",
      };
    }
  }
});

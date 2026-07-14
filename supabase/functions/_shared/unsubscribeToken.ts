// Signed unsubscribe tokens.
//
// Replaces the previous `btoa(dossierId)` scheme, which let anyone who knew a
// dossier UUID forge an unsubscribe link and write to that row. The token now
// carries an HMAC-SHA256 signature over the dossierId, keyed by the
// UNSUBSCRIBE_SECRET env var, so it cannot be forged without the secret.
//
// Token format (URL-safe base64 of):  `${dossierId}.${signatureBase64Url}`

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecodeToString(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/")
    + "=".repeat((4 - (input.length % 4)) % 4);
  return atob(padded);
}

async function hmacSignatureB64Url(dossierId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(dossierId));
  return base64UrlEncode(new Uint8Array(sig));
}

// Constant-time string compare (avoid signature timing oracle).
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Build a signed unsubscribe token for a dossier. */
export async function signUnsubscribeToken(dossierId: string, secret: string): Promise<string> {
  const sig = await hmacSignatureB64Url(dossierId, secret);
  return base64UrlEncode(new TextEncoder().encode(`${dossierId}.${sig}`));
}

/** Verify a token. Returns the dossierId on success, or null if invalid/forged. */
export async function verifyUnsubscribeToken(token: string, secret: string): Promise<string | null> {
  let decoded: string;
  try {
    decoded = base64UrlDecodeToString(token);
  } catch {
    return null;
  }
  const dot = decoded.lastIndexOf(".");
  if (dot <= 0) return null;
  const dossierId = decoded.slice(0, dot);
  const sig = decoded.slice(dot + 1);
  const expected = await hmacSignatureB64Url(dossierId, secret);
  if (!timingSafeEqual(sig, expected)) return null;
  return dossierId;
}

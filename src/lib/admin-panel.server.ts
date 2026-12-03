/** Admin panel uchun parol + imzolangan token (faqat server tomonda). */

const TTL_MS = 12 * 60 * 60 * 1000; // 12 soat

function secretKey(): string {
  const secret = process.env["ADMIN_PANEL_SECRET"];
  if (!secret || secret.length < 32) throw new Error("Admin himoyasi sozlanmagan");
  return secret;
}

function adminPassword(): string {
  const password = process.env["ADMIN_PANEL_PASSWORD"];
  if (!password) throw new Error("Admin paroli sozlanmagan");
  return password;
}

function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secretKey()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return b64url(new Uint8Array(sig));
}

export async function createAdminToken(password: string): Promise<string> {
  if (password.trim() !== adminPassword()) throw new Error("Parol noto'g'ri");
  const exp = String(Date.now() + TTL_MS);
  return `${exp}.${await sign(exp)}`;
}

export async function verifyAdminToken(token: string | null | undefined): Promise<boolean> {
  if (!token) return false;
  const [exp, sig, extra] = token.split(".");
  if (!exp || !sig || extra !== undefined || !/^\d{13}$/.test(exp) || !/^[A-Za-z0-9_-]{43}$/.test(sig)) return false;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || expNum <= Date.now() || expNum > Date.now() + TTL_MS) return false;
  try {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secretKey()), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const bytes = Uint8Array.from(atob(sig.replace(/-/g, "+").replace(/_/g, "/") + "="), c => c.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", key, bytes, new TextEncoder().encode(exp));
  } catch { return false; }
}

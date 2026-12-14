import { jwtVerify, SignJWT } from "jose";

/** Shared by the server-only auth helpers and proxy.ts (so no `server-only` import here). */
export const SESSION_COOKIE = "mhs_admin";
export const SESSION_SECONDS = 7 * 24 * 60 * 60;

function key(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(key());
}

/** Returns false for a missing, forged, expired or unverifiable token (including a bad secret). */
export async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload.role === "admin";
  } catch {
    return false;
  }
}

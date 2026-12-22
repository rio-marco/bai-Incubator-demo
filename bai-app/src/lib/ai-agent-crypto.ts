import crypto from "crypto";

const KEY_BYTES = 32;
const IV_BYTES = 12;

function parseKey(raw: string): Buffer {
  const value = raw.trim();
  if (!value) throw new Error("AI_AGENT_CREDENTIAL_SECRET is not configured.");

  // Preferred: base64-encoded 32-byte key.
  try {
    const b64 = Buffer.from(value, "base64");
    // Avoid accepting plain short strings that base64-decodes oddly; require round-trip stability.
    if (b64.length === KEY_BYTES && b64.toString("base64").replace(/=+$/, "") === value.replace(/=+$/, "")) {
      return b64;
    }
  } catch {
    // fall through
  }

  // Hex-encoded 32-byte key.
  if (/^[0-9a-fA-F]{64}$/.test(value)) {
    return Buffer.from(value, "hex");
  }

  throw new Error(
    "AI_AGENT_CREDENTIAL_SECRET must be a 32-byte key encoded as base64 or 64-char hex.",
  );
}

function getKey(): Buffer {
  const raw = process.env.AI_AGENT_CREDENTIAL_SECRET;
  if (!raw) {
    throw new Error("AI_AGENT_CREDENTIAL_SECRET is not configured.");
  }
  return parseKey(raw);
}

export function encryptSecret(plaintext: string): string {
  const key = getKey();
  const iv = crypto.randomBytes(IV_BYTES);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  // version:iv:tag:ciphertext (base64)
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${ciphertext.toString("base64")}`;
}

export function decryptSecret(payload: string): string {
  const key = getKey();
  const parts = payload.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Invalid encrypted credential format.");
  }
  const iv = Buffer.from(parts[1], "base64");
  const tag = Buffer.from(parts[2], "base64");
  const ciphertext = Buffer.from(parts[3], "base64");
  if (iv.length !== IV_BYTES || tag.length !== 16 || ciphertext.length === 0) {
    throw new Error("Invalid encrypted credential format.");
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return plaintext.toString("utf8");
}

export function isCredentialEncryptionConfigured(): boolean {
  try {
    getKey();
    return true;
  } catch {
    return false;
  }
}

export function getCredentialEncryptionError(): string | null {
  try {
    getKey();
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "Credential encryption is not configured.";
  }
}

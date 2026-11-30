import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";

export const newId = () => randomUUID();
export const sha256Hex = (s: string) => createHash("sha256").update(s).digest("hex");
export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");

// Tanpa 0/O/1/I/L agar mudah dibaca dan diketik.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function generateCompanyCode(): string {
  const part = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `IZN-${part()}-${part()}`;
}
export const normalizeCode = (raw: string) => raw.trim().toUpperCase().replace(/\s+/g, "");

export const hashPassword = (plain: string) => bcrypt.hash(plain, 12);
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash);
// Hash palsu agar waktu respons sama baik email ada maupun tidak.
export const DUMMY_HASH = bcrypt.hashSync("izinin-dummy-password", 12);

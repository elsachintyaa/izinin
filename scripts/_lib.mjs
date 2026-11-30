import mysql from "mysql2/promise";
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import readline from "node:readline";

export const sha256 = (s) => createHash("sha256").update(s).digest("hex");
export const newId = randomUUID;
export const token = () => randomBytes(32).toString("base64url");
const AL = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const newCode = () => { const p = () => Array.from({ length: 4 }, () => AL[randomInt(AL.length)]).join(""); return `IZN-${p()}-${p()}`; };

export async function connect() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST ?? "127.0.0.1", port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root", password: process.env.DB_PASSWORD ?? "", database: process.env.DB_NAME ?? "izinin", timezone: "Z",
  });
  await conn.query("SET time_zone = '+00:00'");
  return conn;
}
export function args() {
  const out = { _: [] };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith("--")) out[a[i].slice(2)] = a[i + 1]?.startsWith("--") || a[i + 1] === undefined ? true : a[++i];
    else out._.push(a[i]);
  }
  return out;
}
export function askHidden(q) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const w = rl._writeToOutput;
    process.stdout.write(q);
    rl._writeToOutput = (s) => { if (s.includes("\n") || s.includes("\r")) w.call(rl, s); };
    rl.question("", (ans) => { rl.close(); process.stdout.write("\n"); resolve(ans); });
  });
}

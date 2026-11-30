import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export const MAX_DOC_BYTES = 5 * 1024 * 1024;
export const STORAGE_ROOT = path.join(process.cwd(), "storage", "leave-documents");

export class DocumentError extends Error {
  constructor(public code: "empty" | "too_large" | "bad_type") {
    super(code);
  }
}

// Tanda pengenal isi file (bukan sekadar ekstensi), supaya file palsu ditolak
const SIGNATURES = new Map<string, number[]>([
  ["pdf", [0x25, 0x50, 0x44, 0x46]],
  ["png", [0x89, 0x50, 0x4e, 0x47]],
  ["jpg", [0xff, 0xd8, 0xff]],
]);

/** Menyimpan bukti izin. Mengembalikan path relatif: <id-karyawan>/<nama-acak>.<ext> */
export async function saveLeaveDocument(ownerId: string, file: File): Promise<string> {
  if (file.size === 0) throw new DocumentError("empty");
  if (file.size > MAX_DOC_BYTES) throw new DocumentError("too_large");

  const raw = (file.name.split(".").pop() ?? "").toLowerCase();
  const ext = raw === "jpeg" ? "jpg" : raw;
  const signature = SIGNATURES.get(ext);
  if (!signature) throw new DocumentError("bad_type");

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > MAX_DOC_BYTES) throw new DocumentError("too_large");
  if (!signature.every((byte, i) => buf[i] === byte)) throw new DocumentError("bad_type");

  // Nama file dibuat sendiri; nama asli dari pengguna tidak pernah dipakai
  const rel = `${ownerId}/${randomUUID()}.${ext}`;
  const abs = path.join(STORAGE_ROOT, rel);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, buf, { flag: "wx" });
  return rel;
}

export async function removeLeaveDocument(rel: string) {
  const abs = path.join(STORAGE_ROOT, rel);
  if (!abs.startsWith(STORAGE_ROOT + path.sep)) return;
  await unlink(abs);
}
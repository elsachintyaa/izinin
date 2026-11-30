import mysql, { type Pool, type PoolConnection } from "mysql2/promise";

const g = globalThis as unknown as { __izininPool?: Pool };

function createPool(): Pool {
  const pool = mysql.createPool({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "izinin",
    charset: "utf8mb4",
    timezone: "Z",
    waitForConnections: true,
    connectionLimit: 10,
  });
  // Semua waktu disimpan sebagai UTC, apa pun zona waktu server XAMPP.
  pool.on("connection", (conn) => { conn.query("SET time_zone = '+00:00'"); });
  return pool;
}

export const db: Pool = g.__izininPool ?? (g.__izininPool = createPool());

/** Jalankan fungsi dalam satu transaksi; rollback otomatis bila melempar error. */
export async function tx<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

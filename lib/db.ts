import fs from "fs";
import path from "path";
import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

const database = process.env.MYSQL_DATABASE || "usnii_gazar";
if (!/^[A-Za-z0-9_]+$/.test(database)) {
  throw new Error("MYSQL_DATABASE нэр буруу байна.");
}

type DbGlobal = typeof globalThis & {
  ugPool?: Pool | null;
  ugReady?: Promise<void> | null;
};

const dbGlobal = globalThis as DbGlobal;

function hostName() {
  return process.env.MYSQL_HOST || "127.0.0.1";
}

function isLocalHost(host: string) {
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function sslOption() {
  const flag = (process.env.MYSQL_SSL || "").toLowerCase();
  if (flag === "0" || flag === "false") return undefined;
  if (flag === "1" || flag === "true" || !isLocalHost(hostName())) {
    return { rejectUnauthorized: process.env.MYSQL_SSL_REJECT_UNAUTHORIZED !== "false" };
  }
  return undefined;
}

function config(withDatabase: boolean) {
  return {
    host: hostName(),
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: withDatabase ? database : undefined,
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 4,
    connectTimeout: 8000,
    ssl: sslOption(),
  };
}

export function getPool() {
  if (!dbGlobal.ugPool) dbGlobal.ugPool = mysql.createPool(config(true));
  return dbGlobal.ugPool;
}

async function closePool() {
  const current = dbGlobal.ugPool ?? null;
  dbGlobal.ugPool = null;
  if (!current) return;
  try {
    await current.end();
  } catch {
    // Pool may already be closed after a failed connect.
  }
}

async function exec(sql: string, params: unknown[] = []) {
  await getPool().query(sql, params);
}

const schema = [
  `CREATE TABLE IF NOT EXISTS settings (
    id TINYINT PRIMARY KEY,
    payload JSON NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS stats (
    id VARCHAR(64) PRIMARY KEY,
    value VARCHAR(120) NOT NULL,
    label VARCHAR(255) NOT NULL,
    sort_order INT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS menus (
    id VARCHAR(64) PRIMARY KEY,
    parent_id VARCHAR(64) NULL,
    label VARCHAR(500) NOT NULL,
    href VARCHAR(500) NOT NULL,
    visible TINYINT(1) NOT NULL,
    sort_order INT NOT NULL,
    depth INT NOT NULL,
    INDEX menus_parent (parent_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS news (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(190) NOT NULL,
    title TEXT NOT NULL,
    date VARCHAR(32) NOT NULL,
    category VARCHAR(160) NOT NULL,
    excerpt TEXT NOT NULL,
    body LONGTEXT NOT NULL,
    image VARCHAR(500) NOT NULL,
    featured TINYINT(1) NOT NULL,
    sort_order INT NOT NULL,
    UNIQUE KEY news_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS trainings (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(190) NOT NULL,
    title TEXT NOT NULL,
    date VARCHAR(32) NOT NULL,
    category VARCHAR(160) NOT NULL,
    excerpt TEXT NOT NULL,
    body LONGTEXT NOT NULL,
    image VARCHAR(500) NOT NULL,
    featured TINYINT(1) NOT NULL,
    sort_order INT NOT NULL,
    UNIQUE KEY trainings_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS services (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(190) NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    body LONGTEXT NOT NULL,
    image VARCHAR(500) NOT NULL,
    icon VARCHAR(80) NOT NULL,
    sort_order INT NOT NULL,
    UNIQUE KEY services_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS basins (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(190) NOT NULL,
    title TEXT NOT NULL,
    region VARCHAR(160) NOT NULL,
    summary TEXT NOT NULL,
    body LONGTEXT NOT NULL,
    image VARCHAR(500) NOT NULL,
    sort_order INT NOT NULL,
    UNIQUE KEY basins_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS vacancies (
    id VARCHAR(64) PRIMARY KEY,
    title TEXT NOT NULL,
    unit VARCHAR(255) NOT NULL,
    rank_name VARCHAR(255) NOT NULL,
    deadline VARCHAR(32) NOT NULL,
    status VARCHAR(16) NOT NULL,
    body LONGTEXT NOT NULL,
    sort_order INT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS gallery (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    caption TEXT NOT NULL,
    sort_order INT NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS pages (
    slug VARCHAR(64) PRIMARY KEY,
    payload JSON NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS custom_pages (
    id VARCHAR(64) PRIMARY KEY,
    slug VARCHAR(190) NOT NULL,
    eyebrow VARCHAR(255) NOT NULL,
    title TEXT NOT NULL,
    lead_text TEXT NOT NULL,
    body LONGTEXT NOT NULL,
    image VARCHAR(500) NOT NULL,
    highlights JSON NOT NULL,
    sort_order INT NOT NULL,
    UNIQUE KEY custom_pages_slug (slug)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    topic VARCHAR(120) NOT NULL,
    body TEXT NOT NULL,
    created_at VARCHAR(40) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS admin_users (
    username VARCHAR(80) PRIMARY KEY,
    salt VARCHAR(64) NOT NULL,
    hash VARCHAR(128) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

async function createDatabase() {
  const conn = await mysql.createConnection(config(false));
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } finally {
    await conn.end();
  }
}

async function createTables() {
  for (const sql of schema) await exec(sql);
}

function isMissingDatabase(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "ER_BAD_DB_ERROR");
}

export async function ensureDb() {
  if (!dbGlobal.ugReady) {
    dbGlobal.ugReady = (async () => {
      try {
        await createTables();
      } catch (error) {
        if (!isMissingDatabase(error)) throw error;
        await createDatabase();
        await closePool();
        await createTables();
      }
    })().catch(async (error) => {
      dbGlobal.ugReady = null;
      await closePool();
      throw error;
    });
  }
  await dbGlobal.ugReady;
}

export async function query<T extends RowDataPacket[]>(sql: string, params: unknown[] = []) {
  await ensureDb();
  const [rows] = await getPool().query<T>(sql, params);
  return rows;
}

export async function execute(sql: string, params: unknown[] = []) {
  await ensureDb();
  const [result] = await getPool().query<ResultSetHeader>(sql, params);
  return result;
}

export async function withTransaction<T>(work: (conn: PoolConnection) => Promise<T>) {
  await ensureDb();
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export function readJsonFile<T>(name: string): T | null {
  const file = path.join(process.cwd(), "data", name);
  try {
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
}

export type { ResultSetHeader, RowDataPacket };

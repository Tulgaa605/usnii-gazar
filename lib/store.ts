import { cache } from "react";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { query, readJsonFile, withTransaction } from "@/lib/db";
import { seed } from "@/lib/seed";
import type { CustomPage, MenuItem, MenuLink, NewsItem, PageContent, SiteData } from "@/lib/types";

type MenuRow = RowDataPacket & {
  id: string;
  parent_id: string | null;
  label: string;
  href: string;
  visible: number;
  sort_order: number;
};

function isSite(data: unknown): data is SiteData {
  if (!data || typeof data !== "object") return false;
  const site = data as SiteData;
  return Boolean(site.settings && Array.isArray(site.menus) && Array.isArray(site.news) && Array.isArray(site.services) && Array.isArray(site.basins));
}

function asJson<T>(value: unknown): T {
  if (typeof value === "string") return JSON.parse(value) as T;
  return value as T;
}

function flattenMenus(items: MenuLink[], parentId: string | null, depth: number, rows: Array<[string, string | null, string, string, number, number, number]>) {
  items.forEach((item, index) => {
    rows.push([item.id, parentId, item.label, item.href, item.visible ? 1 : 0, index, depth]);
    if (item.children?.length) flattenMenus(item.children, item.id, depth + 1, rows);
  });
}

function buildMenus(rows: MenuRow[]): MenuItem[] {
  const grouped = new Map<string | null, MenuRow[]>();
  for (const row of rows) {
    const key = row.parent_id;
    const list = grouped.get(key) ?? [];
    list.push(row);
    grouped.set(key, list);
  }
  const build = (parentId: string | null): MenuLink[] =>
    (grouped.get(parentId) ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((row) => ({
        id: row.id,
        label: row.label,
        href: row.href,
        visible: Boolean(row.visible),
        children: build(row.id),
      }));
  return build(null).map((item) => ({ ...item, children: item.children ?? [] }));
}

async function replaceRows(conn: PoolConnection, table: string, columns: string[], rows: unknown[][]) {
  await conn.query(`DELETE FROM ${table}`);
  if (!rows.length) return;
  const placeholders = rows.map(() => `(${columns.map(() => "?").join(",")})`).join(",");
  await conn.query(`INSERT INTO ${table} (${columns.join(",")}) VALUES ${placeholders}`, rows.flat());
}

async function writeSite(conn: PoolConnection, data: SiteData) {
  await conn.query("DELETE FROM settings");
  await conn.query("INSERT INTO settings (id, payload) VALUES (1, CAST(? AS JSON))", [JSON.stringify(data.settings)]);

  await replaceRows(
    conn,
    "stats",
    ["id", "value", "label", "sort_order"],
    data.stats.map((item, index) => [item.id, item.value, item.label, index]),
  );

  const menuRows: Array<[string, string | null, string, string, number, number, number]> = [];
  flattenMenus(data.menus, null, 0, menuRows);
  await replaceRows(conn, "menus", ["id", "parent_id", "label", "href", "visible", "sort_order", "depth"], menuRows);

  const writeNews = (table: "news" | "trainings", items: NewsItem[]) =>
    replaceRows(
      conn,
      table,
      ["id", "slug", "title", "date", "category", "excerpt", "body", "image", "featured", "sort_order"],
      items.map((item, index) => [item.id, item.slug, item.title, item.date, item.category, item.excerpt, item.body, item.image, item.featured ? 1 : 0, index]),
    );
  await writeNews("news", data.news);
  await writeNews("trainings", data.trainings ?? []);

  await replaceRows(
    conn,
    "services",
    ["id", "slug", "title", "summary", "body", "image", "icon", "sort_order"],
    data.services.map((item, index) => [item.id, item.slug, item.title, item.summary, item.body, item.image, item.icon, index]),
  );
  await replaceRows(
    conn,
    "basins",
    ["id", "slug", "title", "region", "summary", "body", "image", "sort_order"],
    data.basins.map((item, index) => [item.id, item.slug, item.title, item.region, item.summary, item.body, item.image, index]),
  );
  await replaceRows(
    conn,
    "vacancies",
    ["id", "title", "unit", "rank_name", "deadline", "status", "body", "sort_order"],
    data.vacancies.map((item, index) => [item.id, item.title, item.unit, item.rank, item.deadline, item.status, item.body, index]),
  );
  await replaceRows(
    conn,
    "gallery",
    ["id", "title", "url", "caption", "sort_order"],
    data.gallery.map((item, index) => [item.id, item.title, item.url, item.caption, index]),
  );

  await conn.query("DELETE FROM pages");
  for (const [slug, page] of Object.entries(data.pages)) {
    await conn.query("INSERT INTO pages (slug, payload) VALUES (?, CAST(? AS JSON))", [slug, JSON.stringify(page)]);
  }

  await replaceRows(
    conn,
    "custom_pages",
    ["id", "slug", "eyebrow", "title", "lead_text", "body", "image", "highlights", "sort_order"],
    data.customPages.map((item, index) => [item.id, item.slug, item.eyebrow, item.title, item.lead, item.body, item.image, JSON.stringify(item.highlights ?? []), index]),
  );
}

async function readSite(): Promise<SiteData | null> {
  const settingsRows = await query<RowDataPacket[]>("SELECT payload FROM settings WHERE id = 1");
  if (!settingsRows.length) return null;

  const [stats, menus, news, trainings, services, basins, vacancies, gallery, pages, customPages] = await Promise.all([
    query<RowDataPacket[]>("SELECT id, value, label FROM stats ORDER BY sort_order"),
    query<MenuRow[]>("SELECT id, parent_id, label, href, visible, sort_order FROM menus"),
    query<RowDataPacket[]>("SELECT id, slug, title, date, category, excerpt, body, image, featured FROM news ORDER BY sort_order"),
    query<RowDataPacket[]>("SELECT id, slug, title, date, category, excerpt, body, image, featured FROM trainings ORDER BY sort_order"),
    query<RowDataPacket[]>("SELECT id, slug, title, summary, body, image, icon FROM services ORDER BY sort_order"),
    query<RowDataPacket[]>("SELECT id, slug, title, region, summary, body, image FROM basins ORDER BY sort_order"),
    query<RowDataPacket[]>("SELECT id, title, unit, rank_name, deadline, status, body FROM vacancies ORDER BY sort_order"),
    query<RowDataPacket[]>("SELECT id, title, url, caption FROM gallery ORDER BY sort_order"),
    query<RowDataPacket[]>("SELECT slug, payload FROM pages"),
    query<RowDataPacket[]>("SELECT id, slug, eyebrow, title, lead_text, body, image, highlights FROM custom_pages ORDER BY sort_order"),
  ]);

  const pageMap = Object.fromEntries(pages.map((row) => [row.slug, asJson<PageContent>(row.payload)])) as SiteData["pages"];
  return {
    settings: asJson(settingsRows[0].payload),
    stats: stats.map((row) => ({ id: row.id, value: row.value, label: row.label })),
    menus: buildMenus(menus),
    news: news.map((row) => ({ ...row, featured: Boolean(row.featured) })) as NewsItem[],
    trainings: trainings.map((row) => ({ ...row, featured: Boolean(row.featured) })) as NewsItem[],
    services: services as SiteData["services"],
    basins: basins as SiteData["basins"],
    vacancies: vacancies.map((row) => ({
      id: row.id,
      title: row.title,
      unit: row.unit,
      rank: row.rank_name,
      deadline: row.deadline,
      status: row.status === "closed" ? "closed" : "open",
      body: row.body,
    })),
    gallery: gallery as SiteData["gallery"],
    pages: pageMap,
    customPages: customPages.map((row) => ({
      id: row.id,
      slug: row.slug,
      eyebrow: row.eyebrow,
      title: row.title,
      lead: row.lead_text,
      body: row.body,
      image: row.image,
      highlights: asJson<CustomPage["highlights"]>(row.highlights),
    })),
  };
}

function initialSite(): SiteData {
  const saved = readJsonFile<SiteData>("site.json");
  if (saved && isSite(saved)) {
    if (!Array.isArray(saved.trainings)) saved.trainings = structuredClone(seed.trainings);
    return saved;
  }
  return structuredClone(seed);
}

async function ensureSite() {
  const current = await readSite();
  if (current) return current;
  const data = initialSite();
  await withTransaction((conn) => writeSite(conn, data));
  return data;
}

let memory: { data: SiteData; at: number } | null = null;
const CACHE_MS = 8000;

export function clearSiteCache() {
  memory = null;
}

async function loadSite(): Promise<SiteData> {
  if (memory && Date.now() - memory.at < CACHE_MS) return memory.data;
  try {
    const data = await ensureSite();
    memory = { data, at: Date.now() };
    return data;
  } catch (error) {
    console.error("MySQL уншиж чадсангүй, үндсэн агуулгыг харуулна.", error);
    return structuredClone(seed);
  }
}

export const getSite = cache(loadSite);

export async function saveSite(data: SiteData) {
  if (!isSite(data)) throw new Error("Өгөгдлийн бүтэц дутуу");
  if (!Array.isArray(data.trainings)) data.trainings = [];
  await withTransaction((conn) => writeSite(conn, data));
  clearSiteCache();
}

export async function resetSite() {
  const data = structuredClone(seed);
  await withTransaction((conn) => writeSite(conn, data));
  clearSiteCache();
  return data;
}

import fs from "fs";
import path from "path";
import { seed } from "@/lib/seed";
import type { SiteData } from "@/lib/types";

const file = path.join(process.cwd(), "data", "site.json");

function isSite(data: unknown): data is SiteData {
  if (!data || typeof data !== "object") return false;
  const site = data as SiteData;
  return Boolean(site.settings && Array.isArray(site.menus) && Array.isArray(site.news) && Array.isArray(site.services) && Array.isArray(site.basins));
}

export function getSite(): SiteData {
  try {
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(seed, null, 2), "utf8");
      return structuredClone(seed);
    }
    const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!isSite(parsed)) return structuredClone(seed);
    if (!Array.isArray(parsed.trainings)) parsed.trainings = structuredClone(seed.trainings);
    return parsed;
  } catch {
    return structuredClone(seed);
  }
}

export function saveSite(data: SiteData) {
  if (!isSite(data)) throw new Error("Өгөгдлийн бүтэц дутуу");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

export function resetSite() {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(seed, null, 2), "utf8");
  return structuredClone(seed);
}

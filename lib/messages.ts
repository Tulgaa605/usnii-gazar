import fs from "fs";
import path from "path";
import type { InboxMessage } from "./types";

const file = path.join(process.cwd(), "data", "messages.json");

export function getMessages(): InboxMessage[] {
  try {
    if (!fs.existsSync(file)) return [];
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMessages(items: InboxMessage[]) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(items, null, 2), "utf8");
}

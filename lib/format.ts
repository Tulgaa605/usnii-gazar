const MONTHS = [
  "нэгдүгээр",
  "хоёрдугаар",
  "гуравдугаар",
  "дөрөвдүгээр",
  "тавдугаар",
  "зургадугаар",
  "долдугаар",
  "наймдугаар",
  "есдүгээр",
  "аравдугаар",
  "арван нэгдүгээр",
  "арван хоёрдугаар",
];

export function formatDate(iso: string) {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (match) {
    const month = MONTHS[Number(match[2]) - 1];
    const day = Number(match[3]);
    if (month && day) return `${match[1]} оны ${month} сарын ${day}`;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const month = MONTHS[d.getMonth()];
  if (!month) return iso;
  return `${d.getFullYear()} оны ${month} сарын ${d.getDate()}`;
}

export function safeSrc(url: string) {
  if (!url) return "";
  if (url.startsWith("/uploads/") || url.startsWith("/art/")) return url;
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  return "";
}

export function isPhoto(src: string) {
  return /\.(png|jpe?g|webp|gif)(\?|$)/i.test(src);
}

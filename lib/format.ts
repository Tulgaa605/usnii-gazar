export function formatDate(iso: string) {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("mn-MN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function safeSrc(url: string) {
  if (!url) return "";
  if (url.startsWith("/uploads/") || url.startsWith("/art/")) return url;
  if (url.startsWith("https://") || url.startsWith("http://")) return url;
  return "";
}

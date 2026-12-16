import { safeSrc } from "@/lib/format";

export function SafeImage({ src, alt, className = "cover" }: { src: string; alt: string; className?: string }) {
  const safe = safeSrc(src);
  if (!safe) return <div className={`ph ${className}`} aria-hidden="true" />;
  return <img src={safe} alt={alt} className={className} />;
}

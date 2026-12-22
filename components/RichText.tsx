import type { ReactNode } from "react";

function inline(text: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]+\))/g);
  return parts.map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)$/);
    if (!match) return part;
    const image = match[1] === "Зураг" || /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(match[2]);
    if (image && (match[2].startsWith("/") || match[2].startsWith("http"))) {
      return <img key={index} src={match[2]} alt="" className="rich-img" />;
    }
    const external = match[2].startsWith("http");
    return (
      <a key={index} href={match[2]} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
        {match[1]}
      </a>
    );
  });
}

export function RichText({ text }: { text: string }) {
  const raw = text.trim().split(/\n\n+/).filter(Boolean);
  const blocks: string[] = [];
  for (const block of raw) {
    const prev = blocks[blocks.length - 1];
    if (prev && prev.split("\n").every((line) => line.trim().startsWith("- ")) && block.split("\n").every((line) => line.trim().startsWith("- "))) {
      blocks[blocks.length - 1] = `${prev}\n${block}`;
    } else {
      blocks.push(block);
    }
  }
  return (
    <div className="rich">
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        if (lines.length === 1 && lines[0].startsWith("## ")) return <h3 key={i}>{lines[0].slice(3)}</h3>;
        if (lines.length === 1 && lines[0].length < 90 && lines[0] === lines[0].toLocaleUpperCase("mn-MN") && /[A-ZА-ЯЁӨҮ]/.test(lines[0]) && !/^\d/.test(lines[0])) {
          return <h3 key={i}>{lines[0]}</h3>;
        }
        if (lines[0]?.startsWith("## ") && lines.slice(1).every((line) => line.startsWith("- "))) {
          return (
            <div key={i}>
              <h3>{lines[0].slice(3)}</h3>
              <ul>
                {lines.slice(1).map((line, j) => (
                  <li key={j}>{inline(line.slice(2))}</li>
                ))}
              </ul>
            </div>
          );
        }
        const listAt = lines.findIndex((line) => line.startsWith("- "));
        if (listAt >= 0 && lines.slice(listAt).every((line) => line.startsWith("- "))) {
          return (
            <div key={i}>
              {listAt > 0 && <p>{inline(lines.slice(0, listAt).join(" "))}</p>}
              <ul>
                {lines.slice(listAt).map((line, j) => (
                  <li key={j}>{inline(line.slice(2))}</li>
                ))}
              </ul>
            </div>
          );
        }
        return <p key={i}>{inline(lines.join(" "))}</p>;
      })}
    </div>
  );
}

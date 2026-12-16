export function RichText({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\n+/).filter(Boolean);
  return (
    <div className="rich">
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        if (lines.length === 1 && lines[0].startsWith("## ")) return <h3 key={i}>{lines[0].slice(3)}</h3>;
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={i}>
              {lines.map((line, j) => (
                <li key={j}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{lines.join(" ")}</p>;
      })}
    </div>
  );
}

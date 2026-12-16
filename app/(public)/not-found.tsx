import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <p className="kicker" style={{ color: "#0e7490" }}>404</p>
        <h1 className="serif" style={{ fontFamily: "var(--serif)", fontSize: 64, marginTop: 0 }}>Хуудас олдсонгүй</h1>
        <p>Энэ хаяг байхгүй, эсвэл устгагдсан байна.</p>
        <Link className="btn primary" href="/">Нүүр лүү</Link>
      </div>
    </section>
  );
}

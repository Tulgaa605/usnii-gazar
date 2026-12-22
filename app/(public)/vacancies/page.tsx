import Link from "next/link";
import { RichText } from "@/components/RichText";
import { formatDate } from "@/lib/format";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Сул орон тоо" };

export default async function VacanciesPage() {
  const items = [...(await getSite()).vacancies].sort((a, b) => Number(a.status === "closed") - Number(b.status === "closed"));
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><span>Сул орон тоо</span></nav>
          <p className="kicker">Хүний нөөц</p>
          <h1>Сул орон тооны зар</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap" style={{ display: "grid", gap: 16 }}>
          {items.length === 0 && <p>Одоогоор нээлттэй зар алга.</p>}
          {items.map((item) => (
            <article className="vacancy" key={item.id}>
              <div className="detail-meta">
                <span className={`badge ${item.status}`}>{item.status === "open" ? "Нээлттэй" : "Хаагдсан"}</span>
                <span>{item.unit}</span>
                <span>{item.rank}</span>
                <span className="date">Хугацаа: {formatDate(item.deadline)}</span>
              </div>
              <h2 style={{ margin: 0 }}>{item.title}</h2>
              <RichText text={item.body} />
            </article>
          ))}
          <Link className="btn line" href="/contact">Асуулт илгээх</Link>
        </div>
      </section>
    </>
  );
}

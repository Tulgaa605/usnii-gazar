import Link from "next/link";
import { InnerFrame } from "@/components/InnerFrame";
import { RichText } from "@/components/RichText";
import { formatDate } from "@/lib/format";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Сул орон тоо" };

export default async function VacanciesPage() {
  const items = [...(await getSite()).vacancies].sort((a, b) => Number(a.status === "closed") - Number(b.status === "closed"));
  return (
    <InnerFrame path="/vacancies" kicker="Хүний нөөц" title="Сул орон тооны зар" article={false}>
      <div className="vacancy-list">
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
    </InnerFrame>
  );
}

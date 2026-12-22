import Link from "next/link";
import { ServiceIcon } from "@/components/ServiceIcon";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Үйлчилгээ" };

export default async function ServicesPage() {
  const services = (await getSite()).services;
  return (
    <>
      <section className="page-hero">
        <div className="orb" />
        <div className="wrap page-hero-inner">
          <nav className="crumb"><Link href="/">Нүүр</Link><span>/</span><span>Үйлчилгээ</span></nav>
          <p className="kicker">Үйлчилгээ</p>
          <h1>Үйл ажиллагаа</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap services-grid">
          {services.map((item) => (
            <Link className="service-card" key={item.id} href={`/services/${item.slug}`}>
              <span className="icon-bubble"><ServiceIcon name={item.icon} /></span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
              <span className="more">Дэлгэрэнгүй →</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

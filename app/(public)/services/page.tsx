import Link from "next/link";
import { InnerFrame } from "@/components/InnerFrame";
import { ServiceIcon } from "@/components/ServiceIcon";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Үйлчилгээ" };

export default async function ServicesPage() {
  const services = (await getSite()).services;
  return (
    <InnerFrame path="/services" kicker="Үйлчилгээ" title="Үйл ажиллагаа" article={false}>
      <div className="services-grid">
        {services.map((item) => (
          <Link className="service-card" key={item.id} href={`/services/${item.slug}`}>
            <span className="icon-bubble"><ServiceIcon name={item.icon} /></span>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
            <span className="more">Дэлгэрэнгүй →</span>
          </Link>
        ))}
      </div>
    </InnerFrame>
  );
}

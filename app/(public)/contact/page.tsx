import { ContactForm } from "@/components/ContactForm";
import { InnerFrame } from "@/components/InnerFrame";
import { getSite } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Холбоо барих" };

export default async function ContactPage() {
  const { settings } = await getSite();
  const lat = Number(settings.latitude) || 47.916;
  const lng = Number(settings.longitude) || 106.885;
  const bbox = `${lng - 0.04}%2C${lat - 0.025}%2C${lng + 0.04}%2C${lat + 0.025}`;
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
  return (
    <InnerFrame path="/contact" kicker="Холбоо" title="Бидэнтэй холбогдоорой" article={false}>
      <div className="split">
        <div className="page-article">
          <p className="lead">{settings.address}</p>
          <p>Утас: {settings.phone}<br />И-мэйл: {settings.email}<br />Цаг: {settings.hours}<br />{settings.lunch}</p>
          <ContactForm />
        </div>
        <iframe className="map-frame" title="Байршил" src={map} />
      </div>
    </InnerFrame>
  );
}

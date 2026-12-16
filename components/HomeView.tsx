import Link from "next/link";
import type { SiteData } from "@/lib/types";
import { formatDate, safeSrc } from "@/lib/format";
import { CountUp } from "./CountUp";
import { HeroWater } from "./HeroWater";
import { Reveal } from "./Reveal";
import { SafeImage } from "./SafeImage";
import { BasinCard } from "./BasinCard";
import { ServiceIcon } from "./ServiceIcon";

export function HomeView({ site }: { site: SiteData }) {
  const { settings, stats, news, services, basins, gallery } = site;
  const sorted = [...news].sort((a, b) => b.date.localeCompare(a.date));
  const feature = news.find((item) => item.featured) ?? sorted[0];
  const rest = sorted.filter((item) => item.id !== feature?.id).slice(0, 4);
  const priorities = site.pages.about.highlights;
  const background = safeSrc(settings.heroBackground || "") || "/art/hero-water.jpg";

  return (
    <>
      <section className="hero hero-photo">
        <HeroWater src={background} />
        <div className="drops" aria-hidden="true"><span /><span /><span /><span /><span /></div>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">{settings.heroEyebrow}</p>
            <h1>
              {settings.heroTitle} <span className="accent">{settings.heroAccent}</span>
            </h1>
            <p className="lede">{settings.heroLead}</p>
            <div className="hero-actions">
              <Link className="btn primary" href={settings.primaryHref}>{settings.primaryCta}</Link>
              <Link className="btn ghost" href={settings.secondaryHref}>{settings.secondaryCta}</Link>
            </div>
          </div>
          <div className={`hero-side${settings.heroImage ? "" : " bare"}`}>
            {settings.heroImage ? <SafeImage src={settings.heroImage} alt="" className="hero-art" /> : null}
            {feature && (
              <div className="glass">
                <span className="kicker">Онцлох</span>
                <strong>{feature.title}</strong>
                <Link href={`/news/${feature.slug}`}>Унших →</Link>
              </div>
            )}
          </div>
        </div>
        <svg className="hero-wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#f4fbfb" d="M0 40c180 40 320-36 540-16s360 46 560 10 220-30 340-8v54H0Z" />
        </svg>
      </section>

      <div className="marquee-wrap" aria-hidden="true">
        <div className="marquee">
          {[...basins, ...basins].map((basin, index) => (
            <span key={`${basin.id}-${index}`}>{basin.title.replace(" сав газрын захиргаа", "")}</span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <Reveal>
            <div className="section-head">
              <div>
                <p className="kicker" style={{ color: "#0e7490" }}>Тэргүүлэх чиглэл</p>
                <h2>Усаа хамгаалж, хэрэглээг төлөвлөнө.</h2>
              </div>
              <p>{settings.aboutShort}</p>
            </div>
          </Reveal>
          <div className="cards">
            {priorities.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <article className="card">
                  <span className="tag">0{index + 1}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker" style={{ color: "#0e7490" }}>Үйлчилгээ</p>
              <h2>Иргэн, аж ахуйд үзүүлэх дүгнэлт.</h2>
            </div>
            <Link className="btn line" href="/services">Бүгдийг үзэх</Link>
          </div>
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
        </div>
      </section>

      {feature && (
        <section className="section" style={{ paddingTop: 10 }}>
          <div className="wrap">
            <div className="section-head">
              <div>
                <p className="kicker" style={{ color: "#0e7490" }}>Мэдээ</p>
                <h2>Цаг үеийн мэдээлэл.</h2>
              </div>
              <Link className="btn line" href="/news">Бүх мэдээ</Link>
            </div>
            <div className="news-layout">
              <Link className="feature" href={`/news/${feature.slug}`}>
                <SafeImage src={feature.image} alt="" />
                <div className="feature-body">
                  <div className="detail-meta"><span className="tag">{feature.category}</span><span className="date">{formatDate(feature.date)}</span></div>
                  <h3 style={{ fontFamily: "var(--serif)", fontSize: 32, margin: "8px 0" }}>{feature.title}</h3>
                  <p className="muted">{feature.excerpt}</p>
                </div>
              </Link>
              <div className="side-news">
                {rest.map((item) => (
                  <Link key={item.id} href={`/news/${item.slug}`}>
                    <span className="tag">{item.category}</span>
                    <strong>{item.title}</strong>
                    <span className="date">{formatDate(item.date)}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker" style={{ color: "#0e7490" }}>Сав газар</p>
              <h2>Монгол орны 21 сав газар.</h2>
            </div>
            <Link className="btn line" href="/basins">Газрын зураг биш, бүсээр шүүх</Link>
          </div>
          <div className="basin-grid">
            {basins.slice(0, 6).map((basin, index) => (
              <BasinCard key={basin.id} basin={basin} index={index} />
            ))}
          </div>
          <div className="stat-band">
            {stats.map((stat) => (
              <div className="stat" key={stat.id}>
                <b><CountUp value={stat.value} /></b>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker" style={{ color: "#0e7490" }}>Зургууд</p>
              <h2>Усны орчин.</h2>
            </div>
            <Link className="btn line" href="/gallery">Цомог</Link>
          </div>
          <div className="gallery-strip">
            {gallery.slice(0, 3).map((image) => (
              <Link key={image.id} href="/gallery">
                <SafeImage src={image.url} alt={image.title} className="" />
                <span className="cap">{image.title}</span>
              </Link>
            ))}
          </div>
          <div className="cta-band" style={{ marginTop: 28 }}>
            <div>
              <p className="kicker">Холбоо барих</p>
              <h2>Санал, хүсэлтээ илгээнэ үү.</h2>
              <p>{settings.address}</p>
            </div>
            <Link className="btn ghost" href="/contact">Хүсэлт илгээх</Link>
          </div>
        </div>
      </section>
    </>
  );
}

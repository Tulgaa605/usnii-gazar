"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { uid, uniqueSlug } from "@/lib/slug";
import type { CustomPage, Highlight, MenuItem, MenuLink, NewsItem, PageContent, ServiceItem, SiteData, Basin, Vacancy, GalleryImage, InboxMessage } from "@/lib/types";

const tabs = [
  ["settings", "Тохиргоо"],
  ["menus", "Цэс"],
  ["news", "Мэдээ"],
  ["trainings", "Сургалт"],
  ["services", "Үйлчилгээ"],
  ["basins", "Сав газар"],
  ["vacancies", "Сул орон тоо"],
  ["gallery", "Зургууд"],
  ["pages", "Хуудсууд"],
  ["messages", "Санал хүсэлт"],
] as const;

type Tab = (typeof tabs)[number][0];
type BuiltIn = "about" | "functions" | "greeting" | "transparency";

function moveItem<T>(list: T[], index: number, dir: -1 | 1) {
  const next = index + dir;
  if (next < 0 || next >= list.length) return list;
  const copy = list.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

function TextField({ label, value, onChange, area, rows = 4 }: { label: string; value: string; onChange: (value: string) => void; area?: boolean; rows?: number }) {
  return (
    <label className="a-field">
      <span>{label}</span>
      {area ? <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} /> : <input value={value} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

function ImageField({ label, value, onChange, minWidth, preview }: { label: string; value: string; onChange: (value: string) => void; minWidth?: number; preview?: "hero" }) {
  const [busy, setBusy] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    if (!value) {
      setSize(null);
      return;
    }
    const img = new Image();
    img.onload = () => setSize({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => setSize(null);
    img.src = value;
  }, [value]);
  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      alert(data.error || "Зураг оруулж чадсангүй.");
      return;
    }
    onChange(data.url);
  }
  const tooSmall = Boolean(minWidth && size && size.w < minWidth);
  return (
    <label className="a-field">
      <span>{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="/art/river.svg эсвэл /uploads/..." />
      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => onFile(e.target.files?.[0])} />
      {busy && <em>Оруулж байна…</em>}
      {value && <img className={preview === "hero" ? "thumb hero-preview" : "thumb"} alt="" src={value} />}
      {size && <em className="img-meta">{size.w}×{size.h} px</em>}
      {tooSmall && <em className="img-warn">Энэ зураг жижиг тул нүүрэнд бүдэг харагдана. 1920px-ээс өргөн эх зураг оруулна уу.</em>}
    </label>
  );
}

function HighlightsEditor({ items, onChange }: { items: Highlight[]; onChange: (items: Highlight[]) => void }) {
  return (
    <div>
      <strong>Картууд</strong>
      {items.map((item, index) => (
        <div key={`${item.title}-${index}`} className="editor-form" style={{ marginTop: 8 }}>
          <input value={item.title} onChange={(e) => onChange(items.map((row, i) => i === index ? { ...row, title: e.target.value } : row))} />
          <textarea rows={3} value={item.text} onChange={(e) => onChange(items.map((row, i) => i === index ? { ...row, text: e.target.value } : row))} />
          <button type="button" className="danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>Хасах</button>
        </div>
      ))}
      <button type="button" className="mini" onClick={() => onChange([...items, { title: "Шинэ карт", text: "" }])}>Карт нэмэх</button>
    </div>
  );
}

export function AdminPanel() {
  const [authed, setAuthed] = useState(false);
  const [booting, setBooting] = useState(true);
  const [site, setSite] = useState<SiteData | null>(null);
  const [tab, setTab] = useState<Tab>("settings");
  const [selected, setSelected] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [loginError, setLoginError] = useState("");

  function update(recipe: (current: SiteData) => SiteData) {
    setSite((current) => (current ? recipe(current) : current));
    setDirty(true);
  }

  async function load() {
    const res = await fetch("/api/content", { cache: "no-store" });
    if (!res.ok) return;
    setSite(await res.json());
  }

  useEffect(() => {
    fetch("/api/auth/me").then((res) => res.json()).then((data) => {
      setAuthed(Boolean(data.ok));
      setBooting(false);
      if (data.ok) load();
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  useEffect(() => {
    if (tab !== "messages" || !authed) return;
    fetch("/api/messages").then((res) => res.json()).then((data) => setMessages(Array.isArray(data) ? data : []));
  }, [tab, authed]);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setLoginError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: user, password: pass }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.error || "Нэвтэрч чадсангүй.");
      return;
    }
    setAuthed(true);
    load();
  }

  async function save() {
    if (!site) return;
    const slugs = [...site.news.map((item) => item.slug), ...(site.trainings ?? []).map((item) => item.slug), ...site.services.map((item) => item.slug), ...site.basins.map((item) => item.slug), ...site.customPages.map((item) => item.slug)];
    if (new Set(slugs).size !== slugs.length) {
      setToast("Давхардсан холбоос байна. Slug-уудыг ялгаатай болгоно уу.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(site),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      setToast(data.error || "Хадгалж чадсангүй.");
      return;
    }
    setDirty(false);
    setToast("Хадгаллаа.");
  }

  async function reset() {
    if (!confirm("Анхны мэдээлэл рүү буцаах уу? Одоогийн өөрчлөлт устана.")) return;
    await fetch("/api/content/reset", { method: "POST" });
    await load();
    setDirty(false);
    setToast("Анхны мэдээлэл сэргээлээ.");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
    setSite(null);
  }

  if (booting) return <div className="login-screen"><p style={{ color: "white" }}>Ачаалж байна…</p></div>;

  if (!authed) {
    return (
      <div className="login-screen">
        <form className="login-card" onSubmit={login}>
          <p className="kicker" style={{ color: "#0e7490" }}>Усны газар</p>
          <h1>Админ самбар</h1>
          <p className="hint">Анхны нэвтрэлт: <b>admin</b> / <b>water2026</b></p>
          <TextField label="Нэвтрэх нэр" value={user} onChange={setUser} />
          <label className="a-field">
            <span>Нууц үг</span>
            <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
          </label>
          {loginError && <p className="note">{loginError}</p>}
          <button className="btn primary" type="submit">Нэвтрэх</button>
          <Link href="/">Сайт руу буцах</Link>
        </form>
      </div>
    );
  }

  if (!site) return <div className="login-screen"><p style={{ color: "white" }}>Мэдээлэл ачаалж байна…</p></div>;

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <strong>Админ</strong>
        <nav className="admin-nav">
          {tabs.map(([id, label]) => (
            <button key={id} className={tab === id ? "on" : ""} onClick={() => { setTab(id); setSelected(""); }}>{label}</button>
          ))}
        </nav>
        <div style={{ marginTop: "auto" }} className="row-actions">
          <button className="mini" onClick={logout}>Гарах</button>
        </div>
      </aside>
      <section className="admin-main">
        <div className="admin-top">
          <div>
            <h1>{tabs.find((item) => item[0] === tab)?.[1]}</h1>
            {dirty && <span className="dirty">Хадгалаагүй өөрчлөлт байна</span>}
          </div>
          <div className="row-actions">
            {toast && <span className="toast">{toast}</span>}
            <Link className="btn line" href="/" target="_blank">Сайт харах</Link>
            <button className="mini" onClick={reset}>Анхны хувилбар</button>
            <button className="ok" onClick={save} disabled={saving}>{saving ? "Хадгалж байна…" : "Хадгалах"}</button>
          </div>
        </div>
        {tab === "settings" && <SettingsEditor site={site} update={update} />}
        {tab === "menus" && <MenusEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "news" && <NewsEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "trainings" && <TrainingEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "services" && <ServicesEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "basins" && <BasinsEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "vacancies" && <VacancyEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "gallery" && <GalleryEditor site={site} selected={selected} setSelected={setSelected} update={update} />}
        {tab === "pages" && <PagesEditor site={site} selected={selected || "about"} setSelected={setSelected} update={update} />}
        {tab === "messages" && <MessagesPane messages={messages} setMessages={setMessages} />}
      </section>
    </div>
  );
}

function SettingsEditor({ site, update }: { site: SiteData; update: (recipe: (current: SiteData) => SiteData) => void }) {
  const s = site.settings;
  const set = (key: keyof typeof s, value: string) => update((current) => ({ ...current, settings: { ...current.settings, [key]: value } }));
  return (
    <div className="editor" style={{ gridTemplateColumns: "1fr 1fr" }}>
      <div className="editor-form">
        <TextField label="Сайтын нэр" value={s.siteName} onChange={(value) => set("siteName", value)} />
        <TextField label="Тайлбар" value={s.tagline} onChange={(value) => set("tagline", value)} />
        <TextField label="Товч танилцуулга" value={s.aboutShort} onChange={(value) => set("aboutShort", value)} area />
        <TextField label="Нүүрний мөр" value={s.heroEyebrow} onChange={(value) => set("heroEyebrow", value)} />
        <TextField label="Нүүрний гарчиг" value={s.heroTitle} onChange={(value) => set("heroTitle", value)} />
        <TextField label="Онцлох үг" value={s.heroAccent} onChange={(value) => set("heroAccent", value)} />
        <TextField label="Нүүрний тайлбар" value={s.heroLead} onChange={(value) => set("heroLead", value)} area />
        <ImageField label="Нүүрний том зураг (хоосон бол үндсэн зураг гарна)" value={s.heroBackground} onChange={(value) => set("heroBackground", value)} minWidth={1600} preview="hero" />
      </div>
      <div className="editor-form">
        <TextField label="Үндсэн товч" value={s.primaryCta} onChange={(value) => set("primaryCta", value)} />
        <TextField label="Үндсэн холбоос" value={s.primaryHref} onChange={(value) => set("primaryHref", value)} />
        <TextField label="Хоёр дахь товч" value={s.secondaryCta} onChange={(value) => set("secondaryCta", value)} />
        <TextField label="Хоёр дахь холбоос" value={s.secondaryHref} onChange={(value) => set("secondaryHref", value)} />
        <TextField label="Хаяг" value={s.address} onChange={(value) => set("address", value)} area />
        <TextField label="Утас" value={s.phone} onChange={(value) => set("phone", value)} />
        <TextField label="И-мэйл" value={s.email} onChange={(value) => set("email", value)} />
        <TextField label="Цаг" value={s.hours} onChange={(value) => set("hours", value)} />
        <TextField label="Цайны цаг" value={s.lunch} onChange={(value) => set("lunch", value)} />
        <TextField label="Facebook холбоос" value={s.facebook} onChange={(value) => set("facebook", value)} />
        <TextField label="Газрын зургийн өргөрөг" value={s.latitude} onChange={(value) => set("latitude", value)} />
        <TextField label="Газрын зургийн уртраг" value={s.longitude} onChange={(value) => set("longitude", value)} />
        <strong>Тоон үзүүлэлт</strong>
        {site.stats.map((stat, index) => (
          <div key={stat.id} className="form-row">
            <input value={stat.value} onChange={(e) => update((current) => ({ ...current, stats: current.stats.map((row, i) => i === index ? { ...row, value: e.target.value } : row) }))} />
            <input value={stat.label} onChange={(e) => update((current) => ({ ...current, stats: current.stats.map((row, i) => i === index ? { ...row, label: e.target.value } : row) }))} />
          </div>
        ))}
        <button type="button" className="mini" onClick={() => update((current) => ({ ...current, stats: [...current.stats, { id: uid("stat"), value: "1", label: "Шинэ үзүүлэлт" }] }))}>Үзүүлэлт нэмэх</button>
        <PasswordBox />
      </div>
    </div>
  );
}

function PasswordBox() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current, next }),
    });
    const data = await res.json();
    setMsg(data.message || data.error || "");
    if (res.ok) {
      setCurrent("");
      setNext("");
    }
  }
  return (
    <form onSubmit={submit} className="editor-form">
      <strong>Нууц үг солих</strong>
      <input type="password" placeholder="Одоогийн нууц үг" value={current} onChange={(e) => setCurrent(e.target.value)} />
      <input type="password" placeholder="Шинэ нууц үг" value={next} onChange={(e) => setNext(e.target.value)} />
      <button className="mini" type="submit">Солих</button>
      {msg && <p className="note">{msg}</p>}
    </form>
  );
}

function ListPane({ children, onAdd, addLabel }: { children: React.ReactNode; onAdd: () => void; addLabel: string }) {
  return (
    <div className="editor-list">
      <button className="ok" onClick={onAdd}>{addLabel}</button>
      {children}
    </div>
  );
}

function MenusEditor({ site, selected, setSelected, update }: EditorProps) {
  const menu = site.menus.find((item) => item.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Цэс нэмэх" onAdd={() => {
        const item: MenuItem = { id: uid("menu"), label: "Шинэ цэс", href: "/", visible: true, children: [] };
        update((current) => ({ ...current, menus: [...current.menus, item] }));
        setSelected(item.id);
      }}>
        {site.menus.map((item, index) => (
          <button key={item.id} className={`item ${item.id === selected ? "on" : ""}`} onClick={() => setSelected(item.id)}>
            {item.visible ? item.label : `${item.label} (нуусан)`}
            <span className="row-actions">
              <button className="mini" onClick={(e) => { e.stopPropagation(); update((current) => ({ ...current, menus: moveItem(current.menus, index, -1) })); }}>↑</button>
              <button className="mini" onClick={(e) => { e.stopPropagation(); update((current) => ({ ...current, menus: moveItem(current.menus, index, 1) })); }}>↓</button>
            </span>
          </button>
        ))}
      </ListPane>
      {menu && (
        <div className="editor-form">
          <TextField label="Нэр" value={menu.label} onChange={(value) => patchMenu(update, menu.id, { label: value })} />
          <TextField label="Холбоос" value={menu.href} onChange={(value) => patchMenu(update, menu.id, { href: value })} />
          <label className="check"><input type="checkbox" checked={menu.visible} onChange={(e) => patchMenu(update, menu.id, { visible: e.target.checked })} /> Харагдана</label>
          <strong>Дэд цэс</strong>
          <ChildEditor items={menu.children} depth={0} onChange={(children) => patchMenu(update, menu.id, { children })} />
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, menus: current.menus.filter((row) => row.id !== menu.id) })); setSelected(""); }}>Цэс устгах</button>
        </div>
      )}
    </div>
  );
}

function patchMenu(update: EditorProps["update"], id: string, patch: Partial<MenuItem>) {
  update((current) => ({ ...current, menus: current.menus.map((row) => row.id === id ? { ...row, ...patch } : row) }));
}
function ChildEditor({ items, depth, onChange }: { items: MenuLink[]; depth: number; onChange: (items: MenuLink[]) => void }) {
  return (
    <div style={{ display: "grid", gap: 8, marginLeft: depth ? 16 : 0 }}>
      {items.map((child, index) => (
        <div key={child.id} style={{ display: "grid", gap: 6 }}>
          <div className="form-row">
            <input value={child.label} onChange={(e) => onChange(items.map((row, i) => i === index ? { ...row, label: e.target.value } : row))} />
            <input value={child.href} onChange={(e) => onChange(items.map((row, i) => i === index ? { ...row, href: e.target.value } : row))} />
            <button type="button" className="danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>Хасах</button>
          </div>
          <button type="button" className="mini" onClick={() => onChange(items.map((row, i) => i === index ? { ...row, children: [...(row.children ?? []), { id: uid("sub"), label: "Дэд цэс", href: "/", visible: true, children: [] }] } : row))}>Дотор нь цэс нэмэх</button>
          {(child.children?.length ?? 0) > 0 && (
            <ChildEditor items={child.children ?? []} depth={depth + 1} onChange={(children) => onChange(items.map((row, i) => i === index ? { ...row, children } : row))} />
          )}
        </div>
      ))}
      <button type="button" className="mini" onClick={() => onChange([...items, { id: uid("sub"), label: "Дэд цэс", href: "/", visible: true, children: [] }])}>Дэд цэс нэмэх</button>
    </div>
  );
}

type EditorProps = {
  site: SiteData;
  selected: string;
  setSelected: (id: string) => void;
  update: (recipe: (current: SiteData) => SiteData) => void;
};

function NewsEditor({ site, selected, setSelected, update }: EditorProps) {
  const item = site.news.find((row) => row.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Мэдээ нэмэх" onAdd={() => {
        const created: NewsItem = {
          id: uid("news"),
          slug: uniqueSlug("shine-medee", site.news.map((row) => row.slug)),
          title: "Шинэ мэдээ",
          date: new Date().toISOString().slice(0, 10),
          category: "Мэдээ",
          excerpt: "",
          body: "",
          image: "/art/river.svg",
          featured: false,
        };
        update((current) => ({ ...current, news: [created, ...current.news] }));
        setSelected(created.id);
      }}>
        {site.news.map((row) => (
          <button key={row.id} className={`item ${row.id === selected ? "on" : ""}`} onClick={() => setSelected(row.id)}>{row.title}</button>
        ))}
      </ListPane>
      {item && (
        <div className="editor-form">
          <TextField label="Гарчиг" value={item.title} onChange={(value) => patchNews(update, item.id, { title: value })} />
          <TextField label="Холбоос (slug)" value={item.slug} onChange={(value) => patchNews(update, item.id, { slug: value })} />
          <TextField label="Огноо" value={item.date} onChange={(value) => patchNews(update, item.id, { date: value })} />
          <TextField label="Ангилал" value={item.category} onChange={(value) => patchNews(update, item.id, { category: value })} />
          <TextField label="Товч" value={item.excerpt} onChange={(value) => patchNews(update, item.id, { excerpt: value })} area />
          <TextField label="Агуулга. Хоосон мөрөөр догол мөр, ## гарчиг, - жагсаалт" value={item.body} onChange={(value) => patchNews(update, item.id, { body: value })} area rows={12} />
          <ImageField label="Зураг" value={item.image} onChange={(value) => patchNews(update, item.id, { image: value })} />
          <label className="check"><input type="checkbox" checked={item.featured} onChange={(e) => patchNews(update, item.id, { featured: e.target.checked })} /> Нүүрэнд онцлох</label>
          <p className="note">Хадгалсны дараа /news/{item.slug} хаягаар нээгдэнэ.</p>
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, news: current.news.filter((row) => row.id !== item.id) })); setSelected(""); }}>Устгах</button>
        </div>
      )}
    </div>
  );
}
function patchNews(update: EditorProps["update"], id: string, patch: Partial<NewsItem>) {
  update((current) => ({ ...current, news: current.news.map((row) => row.id === id ? { ...row, ...patch } : row) }));
}

function TrainingEditor({ site, selected, setSelected, update }: EditorProps) {
  const items = site.trainings ?? [];
  const item = items.find((row) => row.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Сургалт нэмэх" onAdd={() => {
        const created: NewsItem = {
          id: uid("train"),
          slug: uniqueSlug("shine-surgalt", items.map((row) => row.slug)),
          title: "Шинэ сургалт",
          date: "",
          category: "Сургалт",
          excerpt: "",
          body: "",
          image: "",
          featured: false,
        };
        update((current) => ({ ...current, trainings: [created, ...(current.trainings ?? [])] }));
        setSelected(created.id);
      }}>
        {items.map((row) => (
          <button key={row.id} className={`item ${row.id === selected ? "on" : ""}`} onClick={() => setSelected(row.id)}>{row.title}</button>
        ))}
      </ListPane>
      {item && (
        <div className="editor-form">
          <TextField label="Гарчиг" value={item.title} onChange={(value) => patchTraining(update, item.id, { title: value })} />
          <TextField label="Холбоос (slug)" value={item.slug} onChange={(value) => patchTraining(update, item.id, { slug: value })} />
          <TextField label="Товч" value={item.excerpt} onChange={(value) => patchTraining(update, item.id, { excerpt: value })} area />
          <TextField label="Агуулга. Хоосон мөрөөр догол мөр, ## гарчиг, - жагсаалт" value={item.body} onChange={(value) => patchTraining(update, item.id, { body: value })} area rows={12} />
          <ImageField label="Зураг" value={item.image} onChange={(value) => patchTraining(update, item.id, { image: value })} />
          <p className="note">Хадгалсны дараа /training/{item.slug} хаягаар нээгдэнэ.</p>
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, trainings: (current.trainings ?? []).filter((row) => row.id !== item.id) })); setSelected(""); }}>Устгах</button>
        </div>
      )}
    </div>
  );
}
function patchTraining(update: EditorProps["update"], id: string, patch: Partial<NewsItem>) {
  update((current) => ({ ...current, trainings: (current.trainings ?? []).map((row) => row.id === id ? { ...row, ...patch } : row) }));
}

function ServicesEditor({ site, selected, setSelected, update }: EditorProps) {
  const item = site.services.find((row) => row.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Үйлчилгээ нэмэх" onAdd={() => {
        const created: ServiceItem = { id: uid("svc"), slug: uniqueSlug("shine-uilchilgee", site.services.map((row) => row.slug)), title: "Шинэ үйлчилгээ", summary: "", body: "", image: "/art/spring.svg", icon: "drop" };
        update((current) => ({ ...current, services: [...current.services, created] }));
        setSelected(created.id);
      }}>
        {site.services.map((row) => <button key={row.id} className={`item ${row.id === selected ? "on" : ""}`} onClick={() => setSelected(row.id)}>{row.title}</button>)}
      </ListPane>
      {item && (
        <div className="editor-form">
          <TextField label="Нэр" value={item.title} onChange={(value) => patchService(update, item.id, { title: value })} />
          <TextField label="Холбоос" value={item.slug} onChange={(value) => patchService(update, item.id, { slug: value })} />
          <label className="a-field"><span>Дүрс</span>
            <select value={item.icon} onChange={(e) => patchService(update, item.id, { icon: e.target.value })}>
              <option value="drop">Дусал</option>
              <option value="file">Баримт</option>
              <option value="waves">Долгион</option>
              <option value="recycle">Дахин ашиглалт</option>
              <option value="search">Хайгуул</option>
            </select>
          </label>
          <TextField label="Товч" value={item.summary} onChange={(value) => patchService(update, item.id, { summary: value })} area />
          <TextField label="Агуулга" value={item.body} onChange={(value) => patchService(update, item.id, { body: value })} area rows={10} />
          <ImageField label="Зураг" value={item.image} onChange={(value) => patchService(update, item.id, { image: value })} />
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, services: current.services.filter((row) => row.id !== item.id) })); setSelected(""); }}>Устгах</button>
        </div>
      )}
    </div>
  );
}
function patchService(update: EditorProps["update"], id: string, patch: Partial<ServiceItem>) {
  update((current) => ({ ...current, services: current.services.map((row) => row.id === id ? { ...row, ...patch } : row) }));
}

function BasinsEditor({ site, selected, setSelected, update }: EditorProps) {
  const item = site.basins.find((row) => row.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Сав газар нэмэх" onAdd={() => {
        const created: Basin = { id: uid("basin"), slug: uniqueSlug("shine-sav", site.basins.map((row) => row.slug)), title: "Шинэ сав газар", region: "Төв", summary: "", body: "", image: "" };
        update((current) => ({ ...current, basins: [...current.basins, created] }));
        setSelected(created.id);
      }}>
        {site.basins.map((row) => <button key={row.id} className={`item ${row.id === selected ? "on" : ""}`} onClick={() => setSelected(row.id)}>{row.title}</button>)}
      </ListPane>
      {item && (
        <div className="editor-form">
          <TextField label="Нэр" value={item.title} onChange={(value) => patchBasin(update, item.id, { title: value })} />
          <TextField label="Холбоос" value={item.slug} onChange={(value) => patchBasin(update, item.id, { slug: value })} />
          <TextField label="Бүс (Хойд, Төв, Зүүн, Баруун, Говь)" value={item.region} onChange={(value) => patchBasin(update, item.id, { region: value })} />
          <TextField label="Товч" value={item.summary} onChange={(value) => patchBasin(update, item.id, { summary: value })} area />
          <TextField label="Агуулга" value={item.body} onChange={(value) => patchBasin(update, item.id, { body: value })} area rows={8} />
          <ImageField label="Зураг" value={item.image} onChange={(value) => patchBasin(update, item.id, { image: value })} />
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, basins: current.basins.filter((row) => row.id !== item.id) })); setSelected(""); }}>Устгах</button>
        </div>
      )}
    </div>
  );
}
function patchBasin(update: EditorProps["update"], id: string, patch: Partial<Basin>) {
  update((current) => ({ ...current, basins: current.basins.map((row) => row.id === id ? { ...row, ...patch } : row) }));
}

function VacancyEditor({ site, selected, setSelected, update }: EditorProps) {
  const item = site.vacancies.find((row) => row.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Зар нэмэх" onAdd={() => {
        const created: Vacancy = { id: uid("job"), title: "Шинэ зар", unit: "Усны газар", rank: "", deadline: new Date().toISOString().slice(0, 10), status: "open", body: "" };
        update((current) => ({ ...current, vacancies: [created, ...current.vacancies] }));
        setSelected(created.id);
      }}>
        {site.vacancies.map((row) => <button key={row.id} className={`item ${row.id === selected ? "on" : ""}`} onClick={() => setSelected(row.id)}>{row.title}</button>)}
      </ListPane>
      {item && (
        <div className="editor-form">
          <TextField label="Гарчиг" value={item.title} onChange={(value) => patchVacancy(update, item.id, { title: value })} />
          <TextField label="Нэгж" value={item.unit} onChange={(value) => patchVacancy(update, item.id, { unit: value })} />
          <TextField label="Ангилал" value={item.rank} onChange={(value) => patchVacancy(update, item.id, { rank: value })} />
          <TextField label="Хугацаа" value={item.deadline} onChange={(value) => patchVacancy(update, item.id, { deadline: value })} />
          <label className="a-field"><span>Төлөв</span>
            <select value={item.status} onChange={(e) => patchVacancy(update, item.id, { status: e.target.value as Vacancy["status"] })}>
              <option value="open">Нээлттэй</option>
              <option value="closed">Хаагдсан</option>
            </select>
          </label>
          <TextField label="Агуулга" value={item.body} onChange={(value) => patchVacancy(update, item.id, { body: value })} area rows={12} />
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, vacancies: current.vacancies.filter((row) => row.id !== item.id) })); setSelected(""); }}>Устгах</button>
        </div>
      )}
    </div>
  );
}
function patchVacancy(update: EditorProps["update"], id: string, patch: Partial<Vacancy>) {
  update((current) => ({ ...current, vacancies: current.vacancies.map((row) => row.id === id ? { ...row, ...patch } : row) }));
}

function GalleryEditor({ site, selected, setSelected, update }: EditorProps) {
  const item = site.gallery.find((row) => row.id === selected);
  return (
    <div className="editor">
      <ListPane addLabel="Зураг нэмэх" onAdd={() => {
        const created: GalleryImage = { id: uid("img"), title: "Шинэ зураг", url: "", caption: "" };
        update((current) => ({ ...current, gallery: [...current.gallery, created] }));
        setSelected(created.id);
      }}>
        {site.gallery.map((row, index) => (
          <button key={row.id} className={`item ${row.id === selected ? "on" : ""}`} onClick={() => setSelected(row.id)}>
            {row.title}
            <span className="row-actions">
              <button className="mini" onClick={(e) => { e.stopPropagation(); update((current) => ({ ...current, gallery: moveItem(current.gallery, index, -1) })); }}>↑</button>
              <button className="mini" onClick={(e) => { e.stopPropagation(); update((current) => ({ ...current, gallery: moveItem(current.gallery, index, 1) })); }}>↓</button>
            </span>
          </button>
        ))}
      </ListPane>
      {item && (
        <div className="editor-form">
          <TextField label="Нэр" value={item.title} onChange={(value) => patchGallery(update, item.id, { title: value })} />
          <TextField label="Тайлбар" value={item.caption} onChange={(value) => patchGallery(update, item.id, { caption: value })} area />
          <ImageField label="Зураг" value={item.url} onChange={(value) => patchGallery(update, item.id, { url: value })} />
          <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, gallery: current.gallery.filter((row) => row.id !== item.id) })); setSelected(""); }}>Устгах</button>
        </div>
      )}
    </div>
  );
}
function patchGallery(update: EditorProps["update"], id: string, patch: Partial<GalleryImage>) {
  update((current) => ({ ...current, gallery: current.gallery.map((row) => row.id === id ? { ...row, ...patch } : row) }));
}

function PagesEditor({ site, selected, setSelected, update }: EditorProps) {
  const builtIn: BuiltIn[] = ["about", "functions", "greeting", "transparency"];
  const labels: Record<BuiltIn, string> = { about: "Бидний тухай", functions: "Чиг үүрэг", greeting: "Даргын мэндчилгээ", transparency: "Ил тод байдал" };
  const page = builtIn.includes(selected as BuiltIn) ? site.pages[selected as BuiltIn] : site.customPages.find((row) => row.id === selected);
  const custom = site.customPages.find((row) => row.id === selected);
  function patch(partial: Partial<PageContent>) {
    if (builtIn.includes(selected as BuiltIn)) {
      const key = selected as BuiltIn;
      update((current) => ({ ...current, pages: { ...current.pages, [key]: { ...current.pages[key], ...partial } } }));
      return;
    }
    update((current) => ({ ...current, customPages: current.customPages.map((row) => row.id === selected ? { ...row, ...partial } : row) }));
  }
  return (
    <div className="editor">
      <ListPane addLabel="Шинэ хуудас" onAdd={() => {
        const created: CustomPage = { id: uid("page"), slug: uniqueSlug("shine-huudas", site.customPages.map((row) => row.slug)), eyebrow: "Хуудас", title: "Шинэ хуудас", lead: "", body: "", image: "", highlights: [] };
        update((current) => ({ ...current, customPages: [...current.customPages, created] }));
        setSelected(created.id);
      }}>
        {builtIn.map((key) => <button key={key} className={`item ${selected === key ? "on" : ""}`} onClick={() => setSelected(key)}>{labels[key]}</button>)}
        {site.customPages.map((row) => <button key={row.id} className={`item ${selected === row.id ? "on" : ""}`} onClick={() => setSelected(row.id)}>{row.title}</button>)}
      </ListPane>
      {page && (
        <div className="editor-form">
          <TextField label="Жижиг мөр" value={page.eyebrow} onChange={(value) => patch({ eyebrow: value })} />
          <TextField label="Гарчиг" value={page.title} onChange={(value) => patch({ title: value })} />
          {custom && <TextField label="Холбоос. Хуудас /p/ энэ хаягаар нээгдэнэ" value={custom.slug} onChange={(value) => update((current) => ({ ...current, customPages: current.customPages.map((row) => row.id === custom.id ? { ...row, slug: value } : row) }))} />}
          <TextField label="Оршил" value={page.lead} onChange={(value) => patch({ lead: value })} area />
          <TextField label="Агуулга" value={page.body} onChange={(value) => patch({ body: value })} area rows={10} />
          <ImageField label="Зураг" value={page.image} onChange={(value) => patch({ image: value })} />
          <HighlightsEditor items={page.highlights} onChange={(highlights) => patch({ highlights })} />
          {custom && <p className="note">Цэсэнд холбохдоо /p/{custom.slug} гэж бичнэ.</p>}
          {custom && <button type="button" className="danger" onClick={() => { update((current) => ({ ...current, customPages: current.customPages.filter((row) => row.id !== custom.id) })); setSelected("about"); }}>Хуудас устгах</button>}
        </div>
      )}
    </div>
  );
}

function MessagesPane({ messages, setMessages }: { messages: InboxMessage[]; setMessages: (items: InboxMessage[]) => void }) {
  async function remove(id: string) {
    await fetch(`/api/messages?id=${id}`, { method: "DELETE" });
    setMessages(messages.filter((item) => item.id !== id));
  }
  if (messages.length === 0) return <p className="note">Санал хүсэлт алга.</p>;
  return (
    <div className="editor-form">
      {messages.map((item) => (
        <article className="msg" key={item.id}>
          <strong>{item.name}</strong> · {item.email} · {item.topic}
          <p>{item.body}</p>
          <span className="date">{item.createdAt}</span>
          <button className="danger" onClick={() => remove(item.id)}>Устгах</button>
        </article>
      ))}
    </div>
  );
}

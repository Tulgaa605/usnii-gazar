export type MenuLink = {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  children?: MenuLink[];
};

export type MenuItem = MenuLink & {
  children: MenuLink[];
};

export type NewsItem = {
  id: string;
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  body: string;
  image: string;
  featured: boolean;
};

export type ServiceItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  image: string;
  icon: string;
};

export type Basin = {
  id: string;
  slug: string;
  title: string;
  region: string;
  summary: string;
  body: string;
  image: string;
};

export type Vacancy = {
  id: string;
  title: string;
  unit: string;
  rank: string;
  deadline: string;
  status: "open" | "closed";
  body: string;
};

export type GalleryImage = {
  id: string;
  title: string;
  url: string;
  caption: string;
};

export type Stat = {
  id: string;
  value: string;
  label: string;
};

export type Highlight = {
  title: string;
  text: string;
};

export type PageContent = {
  eyebrow: string;
  title: string;
  lead: string;
  body: string;
  image: string;
  highlights: Highlight[];
};

export type CustomPage = PageContent & {
  id: string;
  slug: string;
};

export type Settings = {
  siteName: string;
  tagline: string;
  aboutShort: string;
  heroEyebrow: string;
  heroTitle: string;
  heroAccent: string;
  heroLead: string;
  heroImage: string;
  heroBackground: string;
  primaryCta: string;
  primaryHref: string;
  secondaryCta: string;
  secondaryHref: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  lunch: string;
  facebook: string;
  latitude: string;
  longitude: string;
};

export type SiteData = {
  settings: Settings;
  stats: Stat[];
  menus: MenuItem[];
  news: NewsItem[];
  trainings: NewsItem[];
  services: ServiceItem[];
  basins: Basin[];
  vacancies: Vacancy[];
  gallery: GalleryImage[];
  pages: {
    about: PageContent;
    functions: PageContent;
    greeting: PageContent;
    transparency: PageContent;
  };
  customPages: CustomPage[];
};

export type InboxMessage = {
  id: string;
  name: string;
  email: string;
  topic: string;
  body: string;
  createdAt: string;
};

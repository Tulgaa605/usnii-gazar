import catalog from "./catalog.json";
import official from "./official-content.json";
import type { Basin, CustomPage, MenuItem, NewsItem, ServiceItem, SiteData, Vacancy } from "./types";

export const seed: SiteData = {
  settings: {
    siteName: "Усны газар",
    tagline: "Засгийн газрын хэрэгжүүлэгч агентлаг",
    aboutShort: "Усны нөөцийг хамгаалах, зохистой ашиглах, салбар дундын нэгдсэн менежментийг хэрэгжүүлдэг төрийн байгууллага.",
    heroEyebrow: "Засгийн газрын хэрэгжүүлэгч агентлаг",
    heroTitle: "Усны нөөцийг хамгаалж,",
    heroAccent: "ирээдүйг төлөвлөнө.",
    heroLead: "Монгол орны гол, нуур, булаг шанд, газрын доорх усыг бохирдол, хомстлоос хамгаалж, иргэн, аж ахуйн нэгжид ил тод, шуурхай үйлчилгээ хүргэнэ.",
    heroImage: "",
    heroBackground: "",
    primaryCta: "Үйлчилгээ үзэх",
    primaryHref: "/services",
    secondaryCta: "21 сав газар",
    secondaryHref: "/basins",
    address: "Чингүнжавын гудамж, 2 дугаар хороо, Баянгол дүүрэг, Улаанбаатар хот, 16050",
    phone: "(976-51) 265578, (976-51) 265536",
    email: "office@water.gov.mn",
    hours: "8:30 – 17:30",
    lunch: "12:30 – 13:30 цайны цаг",
    facebook: "",
    latitude: "47.916",
    longitude: "106.885",
  },
  stats: [
    { id: "s1", value: "21", label: "Сав газрын захиргаа" },
    { id: "s2", value: "5", label: "Үндсэн үйлчилгээ" },
    { id: "s3", value: "28", label: "Албан хаагч, 2026 оны эхний хагас" },
    { id: "s4", value: "100%", label: "Хүний нөөцийн мэдээллийн бүрдэл" },
  ],
  menus: catalog.menus as MenuItem[],
  news: official.news as NewsItem[],
  trainings: official.trainings as NewsItem[],
  services: official.services as ServiceItem[],
  basins: official.basins as Basin[],
  vacancies: official.vacancies as Vacancy[],
  gallery: [
    { id: "g1", title: "Гол мөрөн", url: "/art/river.svg", caption: "Сав газрын гол урсцыг илэрхийлсэн зураг." },
    { id: "g2", title: "Нуур", url: "/art/lake.svg", caption: "Нуурын сав газрын усны сан." },
    { id: "g3", title: "Цэнгэг ус", url: "/art/spring.svg", caption: "Ундны цэвэр усны бэлгэдэл." },
    { id: "g4", title: "Тал хээр", url: "/art/steppe.svg", caption: "Хуурай бүсийн усны горим." },
  ],
  pages: official.pages as SiteData["pages"],
  customPages: official.customPages as CustomPage[],
};

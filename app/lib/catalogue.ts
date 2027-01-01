import { services, marketingPlans, websites, work, type Project, type Service } from "./studio";
import { articles, type Article } from "./articles";
import { pricingFaq, servicesFaq } from "./default-faq";
import type { SocialProfiles } from "./social";

export type Faq = [string, string];
export type Testimonial = { name: string; company: string; quote: string; visible: boolean };
export type SeoFields = { path: string; title: string; description: string };
export type Catalogue = {
  services: Service[];
  marketingPlans: typeof marketingPlans;
  websites: typeof websites;
  articles: Article[];
  work: Project[];
  testimonials: Testimonial[];
  pricingFaq: Faq[];
  servicesFaq: Faq[];
  seo: SeoFields[];
  social: SocialProfiles;
};
export type Edition = { version: number; content: Catalogue; pages: SeoFields[] };
export const defaults: Catalogue = {
  services,
  marketingPlans,
  websites,
  work,
  articles,
  pricingFaq,
  servicesFaq,
  testimonials: [],
  seo: [],
  social: {},
};
export const builtInServices = services.map((s) => s.slug);
export function imagePath(key: string, suffix = "webp") {
  return key.startsWith("upload-") ? "/media/" + key.slice(7) : "/images/" + key + "." + suffix;
}
export function visibleContent(site: Catalogue) {
  const { websites, marketingPlans } = site;
  const hidden = new Set([
    ...site.articles.filter((a) => !a.published).map((a) => "/blog/" + a.slug),
    ...site.work.filter((p) => p.visible === false).map((p) => "/portfolio/" + p.slug),
  ]);
  return {
    ...site,
    seo: site.seo.filter((item) => !hidden.has(item.path)),
    services: site.services.map((s) => {
      if (s.slug === "web-development") return { ...s, price: "From ₹" + websites[0].price };
      if (s.slug === "digital-marketing")
        return { ...s, price: "From ₹" + marketingPlans[0].price + " / month" };
      return s;
    }),
    work: site.work.filter((p) => p.visible !== false),
    testimonials: site.testimonials.filter((t) => t.visible),
    articles: site.articles
      .filter((a) => a.published)
      .map((a) => ({
        ...a,
        sections: a.sections.map((s) => ({
          ...s,
          paragraphs: s.paragraphs.flatMap((p) =>
            p === "{{website-prices}}"
              ? websites.map(
                  (p) => p.name + " starts at ₹" + p.price + " and typically takes " + p.timing + ".",
                )
              : [p],
          ),
        })),
      })),
  };
}
export function projectChoice(p: Project) {
  return p.name + (p.concept === false ? " project" : " concept");
}

import type { Metadata } from "next";
import { type Article } from "./articles";
import type { Catalogue } from "./catalogue";
import { getSite } from "./public-site";
import { absolute } from "./origin";

type PageInfo = {
  path: string;
  title: string;
  description: string;
  name: string;
  kind?: "Service" | "CreativeWork" | "BlogPosting";
  article?: Article;
};

// This list is also the sitemap and the allowlist for aggregate traffic counts.
export function pagesFor({ services, work, articles, seo }: Catalogue): PageInfo[] {
  const pages: PageInfo[] = [
    {
      path: "/",
      name: "Home",
      title: "Digital Marketing Agency in Kozhikode, Kerala",
      description:
        "Grow your business with Foxlune in Kozhikode. Explore local SEO, social media marketing, websites, Flutter apps and IT solutions for small teams.",
    },
    {
      path: "/services",
      name: "Services",
      title: "Digital Marketing, Web, Mobile App & IT Services",
      description:
        "Explore Foxlune’s services for Kerala businesses. Compare what’s included, timelines and starting prices for marketing, websites, mobile apps and IT projects.",
    },
    {
      path: "/about",
      name: "About",
      title: "About Our Digital Agency in Kozhikode",
      description:
        "Meet Foxlune, a Kozhikode studio helping small businesses and startups with marketing, websites, Flutter apps and IT. See how we plan and deliver projects.",
    },
    {
      path: "/contact",
      name: "Contact",
      title: "Contact Foxlune in Kozhikode for a Free Quote",
      description:
        "Tell our Kerala team about your website, mobile app, marketing or IT project. Share your goals and budget to request a free quote from Foxlune.",
    },
    {
      path: "/pricing",
      name: "Pricing",
      title: "Website, Flutter App & Marketing Pricing in Kerala",
      description:
        "Compare marketing packages, website costs and custom Flutter app quotes. Find a starting price or ask Foxlune for a custom estimate.",
    },
    {
      path: "/industries",
      name: "Industries",
      title: "Industries We Serve in Kerala",
      description:
        "See how Foxlune adapts website design, local marketing and business software to the way customers find and use your services.",
    },
    {
      path: "/portfolio",
      name: "Portfolio",
      title: "Digital Marketing & Website Design Portfolio",
      description:
        "Browse Foxlune’s portfolio. Explore sample websites, campaigns and business tools, from the initial brief to how we would measure results.",
    },
    {
      path: "/blog",
      name: "Blog",
      title: "Small Business Marketing & Website Guides for Kerala",
      description:
        "Read practical guides from Foxlune on reaching customers in Kozhikode, planning your website budget and following up on new enquiries.",
    },
    ...services.flatMap((service) => {
      const path = "/services/" + service.slug;
      return [
        {
          path,
          name: service.name,
          title:
            (service.slug === "mobile-app-development" && service.name === "Mobile App Development"
              ? "Flutter Mobile App Development"
              : service.name) +
            (service.slug === "digital-marketing" ? " Agency" : "") +
            " in Kozhikode",
          description: service.intro + " See what’s included and how to get started.",
          kind: "Service" as const,
        },
        ...service.offerings.map((item) => ({
          path: path + "/" + item.slug,
          name: item.name,
          title: item.name + " in Kozhikode",
          description: item.benefit + " Explore our " + item.name + " service, scope and delivery timeline.",
          kind: "Service" as const,
        })),
      ];
    }),
    ...work.map((project) => ({
      path: "/portfolio/" + project.slug,
      name: project.name,
      title: project.name + " — " + project.type + (project.concept === false ? "" : " concept"),
      description:
        project.task +
        " See Foxlune’s approach in this " +
        project.type.toLowerCase() +
        (project.concept === false ? " project." : " concept."),
      kind: "CreativeWork" as const,
    })),
    ...articles.map((article) => ({
      path: "/blog/" + article.slug,
      name: article.title,
      title: article.title,
      description: article.description,
      kind: "BlogPosting" as const,
      article,
    })),
  ];
  const edits = new Map(seo.map((item) => [item.path, item]));
  const fit = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…");
  return pages.map((page) => ({
    ...page,
    title: fit(page.title, 140),
    description: fit(page.description, 450),
    ...edits.get(page.path),
  }));
}
export async function publicPages() {
  return pagesFor(await getSite());
}
export function pageFor(pages: PageInfo[], path: string) {
  const page = pages.find((p) => p.path === path);
  if (!page) throw new Error("Unregistered public page " + path);
  return page;
}
export const cardName = (path: string) => (path.slice(1).replaceAll("/", "--") || "home") + ".png";
export const cardURL = (path: string) => absolute("/share/" + cardName(path));

export async function pageMetadata(path: string): Promise<Metadata> {
  const page = pageFor(await publicPages(), path);
  const { description, article } = page;
  const title = page.title + " | Foxlune";
  const url = absolute(path);
  const image = { url: cardURL(path), alt: title, width: 1200, height: 630 };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "Foxlune",
      locale: "en_IN",
      images: [image],
      ...(article
        ? { type: "article", publishedTime: article.published, section: article.topic }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

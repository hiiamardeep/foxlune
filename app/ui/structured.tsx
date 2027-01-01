import { imagePath } from "../lib/catalogue";
import { absolute } from "../lib/origin";
import { pageFor, cardURL, pagesFor } from "../lib/seo";
import { getSite } from "../lib/public-site";
import { socialLinks } from "../lib/social";

export async function Structured({ path }: { path: string }) {
  const content = await getSite();
  const pages = pagesFor(content);
  const profiles = socialLinks(content.social).filter((link) => link.platform !== "whatsapp");
  const { title, description, article, kind, name } = pageFor(pages, path);
  const url = absolute(path);
  const org = { "@id": absolute("/#organization") };
  const site = { "@id": absolute("/#website") };
  const place = {
    "@type": "City",
    name: "Kozhikode",
    containedInPlace: { "@type": "State", name: "Kerala" },
  };
  const crumbs = ["/"];
  for (const part of path.split("/").filter(Boolean))
    crumbs.push(crumbs.at(-1)!.replace(/\/$/, "") + "/" + part);
  const image = article ? absolute(imagePath(article.image, "jpg")) : cardURL(path);
  const graph = [
    {
      ...org,
      "@type": "Organization",
      name: "Foxlune",
      url: absolute("/"),
      logo: absolute("/icon.svg"),
      sameAs: profiles.length ? profiles.map((link) => link.href) : undefined,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kozhikode",
        addressRegion: "Kerala",
        addressCountry: "IN",
      },
      areaServed: place,
    },
    { ...site, "@type": "WebSite", name: "Foxlune", url: absolute("/"), publisher: org, inLanguage: "en-IN" },
    {
      "@type": "WebPage",
      "@id": url + "#page",
      url,
      name: title,
      description,
      isPartOf: site,
      inLanguage: "en-IN",
      breadcrumb: path === "/" ? undefined : { "@id": url + "#breadcrumbs" },
      mainEntity: kind ? { "@id": url + "#subject" } : path === "/" ? org : undefined,
    },
    ...(path === "/"
      ? []
      : [
          {
            "@type": "BreadcrumbList",
            "@id": url + "#breadcrumbs",
            itemListElement: crumbs.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: pageFor(pages, item).name,
              item: absolute(item),
            })),
          },
        ]),
    ...(kind
      ? [
          {
            "@type": kind,
            "@id": url + "#subject",
            url,
            name,
            description,
            image,
            mainEntityOfPage: { "@id": url + "#page" },
            ...(article
              ? {
                  headline: title,
                  author: org,
                  publisher: org,
                  datePublished: article.published,
                  articleSection: article.topic,
                  inLanguage: "en-IN",
                }
              : kind === "Service"
                ? { serviceType: name, areaServed: place, provider: org }
                : { creator: org, genre: "Portfolio project" }),
          },
        ]
      : []),
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
          /</g,
          "\\u003c",
        ),
      }}
    />
  );
}

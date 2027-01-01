import { useEffect, useState } from "react";
import { ArrowUpRight, Pencil, Plus, Search } from "lucide-react";
import type { Edition } from "../../lib/catalogue";
import { networks, platforms, socialUrl } from "../../lib/social";
import { request } from "../client";
import { Editor, type Selection } from "./editor";

const tabs = [
  "Services",
  "Pricing",
  "Blog",
  "Portfolio",
  "Testimonials",
  "Social links",
  "SEO",
  "FAQs",
] as const;
type Tab = (typeof tabs)[number];
type Row = Selection & { title: string; detail: string; path?: string; hidden?: boolean };
function rows({ content: c, pages }: Edition, tab: Tab): Row[] {
  switch (tab) {
    case "Services":
      return c.services.map((s, i) => ({
        key: "services",
        i,
        title: s.name,
        detail: s.offerings.length + " offerings",
        path: "/services/" + s.slug,
      }));
    case "Pricing":
      return [
        ...c.marketingPlans.map((p, i) => ({
          key: "marketingPlans" as const,
          i,
          title: p.name,
          detail: "Marketing · ₹" + p.price + " / month",
          path: "/pricing#digital-marketing",
        })),
        ...c.websites.map((p, i) => ({
          key: "websites" as const,
          i,
          title: p.name,
          detail: "Website · ₹" + p.price + " · " + p.timing,
          path: "/pricing#web-development",
        })),
      ];
    case "Blog":
      return c.articles.map((a, i) => ({
        key: "articles",
        i,
        title: a.title,
        detail: a.topic + " · " + (a.published || "Draft"),
        hidden: !a.published,
        path: "/blog/" + a.slug,
      }));
    case "Portfolio":
      return c.work.map((p, i) => ({
        key: "work",
        i,
        title: p.name,
        detail: p.type + (p.concept === false ? " · Client work" : " · Concept"),
        hidden: p.visible === false,
        path: "/portfolio/" + p.slug,
      }));
    case "Testimonials":
      return c.testimonials.map((t, i) => ({
        key: "testimonials",
        i,
        title: [t.name, t.company].filter(Boolean).join(" · "),
        detail: t.quote,
        hidden: !t.visible,
        path: "/",
      }));
    case "Social links":
      return platforms.map((platform, i) => {
        const path = socialUrl(platform, c.social[platform]);
        return {
          key: "social",
          i,
          title: networks[platform].name,
          detail: path || networks[platform].hint,
          path,
          hidden: !path,
        };
      });
    case "SEO":
      return pages.map((p, i) => ({
        key: "seo",
        i,
        title: p.title,
        detail: p.path + (c.seo.some((s) => s.path === p.path) ? " · Custom" : " · Automatic"),
        path: p.path,
        hidden:
          c.articles.some((a) => !a.published && p.path === "/blog/" + a.slug) ||
          c.work.some((w) => w.visible === false && p.path === "/portfolio/" + w.slug),
      }));
    case "FAQs":
      return [
        {
          key: "pricingFaq",
          i: 0,
          title: "Pricing",
          detail: c.pricingFaq.length + " questions",
          path: "/pricing",
        },
        {
          key: "servicesFaq",
          i: 0,
          title: "Services overview",
          detail: c.servicesFaq.length + " questions",
          path: "/services",
        },
        ...c.services.map((s, i) => ({
          key: "serviceFaq" as const,
          i,
          title: s.name,
          detail: s.faq.length + " questions",
          path: "/services/" + s.slug,
        })),
      ];
  }
}
const create: Partial<Record<Tab, Selection["key"][]>> = {
  Services: ["services"],
  Pricing: ["marketingPlans", "websites"],
  Blog: ["articles"],
  Portfolio: ["work"],
  Testimonials: ["testimonials"],
};
export const names = {
  services: "service",
  marketingPlans: "marketing plan",
  websites: "website package",
  articles: "article",
  work: "project",
  testimonials: "testimonial",
  social: "social link",
  seo: "SEO metadata",
  pricingFaq: "pricing FAQs",
  servicesFaq: "services FAQs",
  serviceFaq: "service FAQs",
};
export function Content() {
  const [edition, setEdition] = useState<Edition>();
  const [tab, setTab] = useState<Tab>("Services");
  const [selection, select] = useState<Selection>();
  const [filter, search] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  async function load() {
    setError("");
    try {
      setEdition(await request<Edition>("/api/content"));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  if (error)
    return (
      <p className="crm-error">
        {error} <button onClick={load}>Retry</button>
      </p>
    );
  if (!edition) return <p role="status">Loading site content…</p>;
  const list = rows(edition, tab).filter((r) =>
    [r.title, r.detail, r.path].join(" ").toLowerCase().includes(filter.trim().toLowerCase()),
  );
  return (
    <section className="block cms">
      <nav aria-label="Website content">
        {tabs.map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              setTab(t);
              search("");
              setNotice("");
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      <div className="cms-tools">
        <label>
          <Search />
          <input
            type="search"
            value={filter}
            onChange={(e) => search(e.target.value)}
            placeholder={"Find in " + tab}
            aria-label={"Find in " + tab}
          />
        </label>
        {create[tab]?.map((key) => (
          <button key={key} className="crm-btn primary" onClick={() => select({ key, i: -1 })}>
            <Plus />
            Add {names[key]}
          </button>
        ))}
      </div>
      {notice && (
        <p className="crm-notice" role="status">
          {notice}
        </p>
      )}
      {!list.length && (
        <p className="no-items">
          {filter ? "No matches. Try another search." : "No " + tab.toLowerCase() + " yet."}
        </p>
      )}
      {list.map((r) => (
        <div className="cms-row" key={r.key + r.i}>
          <button onClick={() => select(r)}>
            <strong>{r.title}</strong>
            <small>{r.detail}</small>
          </button>
          {r.hidden ? (
            <small>Hidden</small>
          ) : (
            <a
              href={r.path}
              target="_blank"
              rel="noreferrer"
              className="square"
              aria-label={"View " + r.title}
            >
              <ArrowUpRight />
            </a>
          )}
          <button className="crm-btn" aria-label={"Edit " + r.title} onClick={() => select(r)}>
            <Pencil /> Edit
          </button>
        </div>
      ))}
      {selection && (
        <Editor
          edition={edition}
          selection={selection}
          title={
            selection.key === "social"
              ? "Edit " + networks[platforms[selection.i]].name + " link"
              : (selection.i < 0 ? "Add " : "Edit ") + names[selection.key]
          }
          onClose={() => select(undefined)}
          onSave={(next) => {
            setEdition(next);
            select(undefined);
            search("");
            setNotice("Changes saved to the website.");
          }}
        />
      )}
    </section>
  );
}

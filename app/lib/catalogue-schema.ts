import { z } from "zod";
import { day } from "./billing";
import { builtInServices } from "./catalogue";
import { networks, platforms, socialUrl } from "./social";

const text = (n: number) => z.string().trim().min(1, "Required").max(n);
const slug = text(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens");
const optionalSlug = z.union([slug, z.literal("")]);
const image = z.string().regex(/^upload-[0-9a-f-]{36}$/);
const lines = (length: number, count: number) =>
  z
    .array(z.string())
    .transform((items) => items.filter((s) => s.trim()))
    .pipe(z.array(text(length)).min(1).max(count));
const list = lines(400, 50);
const faq = z.array(z.tuple([text(250), text(2000)])).max(60);
const price = z
  .string()
  .regex(/^[0-9,]+$/)
  .transform((s) => Number(s.replaceAll(",", "")))
  .pipe(z.number().int().positive().max(999999999))
  .transform((n) => n.toLocaleString("en-IN"));
const unique = (values: string[]) => new Set(values).size === values.length;
const offering = z.object({
  slug,
  name: text(65),
  project: optionalSlug,
  benefit: text(600),
  includes: list,
  timing: text(140),
});
const service = z.object({
  slug,
  name: text(65),
  art: z.union([z.enum(["signal", "code", "mobile", "stack"]), image]),
  intro: text(600),
  heading: text(180),
  body: text(3000),
  price: text(120),
  timing: text(140),
  faq,
  offerings: z
    .array(offering)
    .max(60)
    .refine((a) => unique(a.map((o) => o.slug)), "Duplicate offering URL"),
});
const project = z.object({
  slug,
  name: text(58),
  type: text(120),
  service: slug,
  art: z.union([z.enum(["tide", "mira", "fold", "courtly", "aara", "nila", "canvas"]), image]),
  task: text(700),
  idea: text(4000),
  details: list,
  measure: text(1000),
  concept: z.boolean().default(true),
  visible: z.boolean().default(true),
});
const article = z.object({
  slug,
  topic: text(48),
  service: slug,
  offering: optionalSlug,
  image: z.union([z.enum(["flight", "cafe", "blueprint"]), image]),
  alt: text(250),
  title: text(140),
  description: text(450),
  published: z.union([
    z.literal(""),
    z.iso.date().refine((date) => date <= day(), "Use today or a past publication date."),
  ]),
  lead: text(3000),
  sections: z
    .array(z.object({ title: text(190), paragraphs: lines(8000, 60) }))
    .min(1)
    .max(40),
  takeaway: text(2000),
  link: text(90),
});
export const catalogueSchema = z
  .object({
    services: z.array(service).min(4).max(40),
    marketingPlans: z
      .array(z.object({ name: text(60), price, features: list }))
      .min(1)
      .max(20),
    websites: z
      .array(z.object({ name: text(58), price, timing: text(140) }))
      .min(4)
      .max(30),
    articles: z.array(article).max(500),
    work: z.array(project).max(500),
    testimonials: z
      .array(
        z.object({
          name: text(100),
          company: z.string().trim().max(130),
          quote: text(900),
          visible: z.boolean(),
        }),
      )
      .max(100),
    seo: z
      .array(z.object({ path: text(180).startsWith("/"), title: text(140), description: text(450) }))
      .max(3000),
    pricingFaq: faq,
    servicesFaq: faq,
    social: z.partialRecord(z.enum(platforms), z.string().trim().max(500)).default({}),
  })
  .superRefine((c, ctx) => {
    function issue(message: string) {
      ctx.addIssue({ code: "custom", message });
    }
    for (const key of platforms) {
      if (c.social[key] && !socialUrl(key, c.social[key]))
        issue("Check the " + networks[key].name + " link. " + networks[key].hint + " required.");
    }
    for (const values of [c.services, c.work, c.articles])
      if (!unique(values.map((v) => v.slug))) issue("Each page in a section needs a unique URL.");
    if (c.services.some((s) => ["all", "multiple", "unsure"].includes(s.slug)))
      issue("This URL is reserved. Choose a different service slug.");
    for (const plans of [c.websites, c.marketingPlans])
      if (!unique(plans.map((p) => p.name.toLowerCase()))) issue("Give each package a different name.");
    if (!unique(c.seo.map((s) => s.path))) issue("Duplicate SEO page.");
    if (builtInServices.some((slug) => !c.services.some((s) => s.slug === slug)))
      issue("Keep the original service URLs.");
    for (const p of [...c.work, ...c.articles]) {
      const service = c.services.find((s) => s.slug === p.service);
      if (!service) issue("Choose an existing service.");
      if ("offering" in p && p.offering && !service?.offerings.some((o) => o.slug === p.offering))
        issue("Choose an existing offering for " + p.title);
    }
    for (const s of c.services)
      for (const o of s.offerings) {
        if (o.project && !c.work.some((p) => p.slug === o.project))
          issue("Choose an existing project for " + o.name);
        if ((s.slug + " / " + o.name).length > 100)
          issue("Shorten the offering name to fit the enquiry form.");
      }
    for (const p of c.work)
      if ((p.service + " / " + p.name + " concept").length > 100)
        issue("Shorten the project name to fit the enquiry form.");
  });

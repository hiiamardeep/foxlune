import { projectChoice } from "../lib/catalogue";
import { getSite } from "../lib/public-site";
import { Structured } from "../ui/structured";
import { SocialLinks } from "../ui/social-links";
import { pageMetadata } from "../lib/seo";
import { Clock3, MapPin, FileText } from "lucide-react";

import { Label } from "../ui/shared";
import QuoteForm from "./quote-form";

export const generateMetadata = () => pageMetadata("/contact");

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ContactPage({ searchParams }: Props) {
  const { marketingPlans, services, websites, work, social } = await getSite();
  const query = await searchParams;
  const categories = services.map((s) => ({
    name: s.name,
    slug: s.slug,
    options: [
      ...s.offerings.map((o) => o.name),
      ...(s.slug === "digital-marketing"
        ? marketingPlans.map((p) => p.name)
        : s.slug === "web-development"
          ? websites.map((p) => p.name + " package")
          : []),
      ...work.filter((p) => p.service === s.slug).map(projectChoice),
    ],
  }));
  const service = categories.find((s) => s.slug === query.service);
  const interest = service?.options.find((o) => o === query.interest);
  return (
    <main className="studio">
      <Structured path={"/contact"} />
      <section className="wrap section contact">
        <div>
          <Label>Get a free quote</Label>
          <h1>
            Tell us about
            <br />
            your <em>project.</em>
          </h1>
          <p className="lead">
            Share what you want to achieve. We’ll review your brief and get in touch to discuss scope, cost
            and timing.
          </p>
          <div className="contact-points">
            <span>
              <MapPin /> Kozhikode, Kerala, India
            </span>
            <span>
              <Clock3 /> We aim to reply within 24 hours
            </span>
            <span>
              <FileText /> Free estimate with no obligation
            </span>
          </div>
          <SocialLinks profiles={social} />
        </div>
        <QuoteForm
          key={JSON.stringify([service?.slug, interest])}
          categories={categories}
          initial={service?.slug}
          interest={interest}
        />
      </section>
    </main>
  );
}

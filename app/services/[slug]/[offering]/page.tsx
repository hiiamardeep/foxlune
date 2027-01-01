import { getSite } from "../../../lib/public-site";
import { Structured } from "../../../ui/structured";
import { pageMetadata } from "../../../lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";
import { quote } from "../../../lib/studio";
import { Label, Button, Intro, FAQ, Callout, TextLink } from "../../../ui/shared";
import { ProjectCard } from "../../../ui/project";

type Props = { params: Promise<{ slug: string; offering: string }> };

async function offeringFor({ params }: Props) {
  const { slug, offering } = await params;
  const service = (await getSite()).services.find((s) => s.slug === slug) ?? notFound();
  const item = service.offerings.find((o) => o.slug === offering) ?? notFound();
  return { service, item };
}

export async function generateMetadata(props: Props) {
  const { service, item } = await offeringFor(props);
  return pageMetadata("/services/" + service.slug + "/" + item.slug);
}

export default async function OfferingPage(props: Props) {
  const { service, item } = await offeringFor(props);
  const href = quote(service.slug, item.name);
  const { work, marketingPlans, websites } = await getSite();
  const price =
    (
      {
        "web-development/business-websites": "From ₹" + websites[1].price,
        "web-development/landing-pages": "From ₹" + websites[0].price,
        "web-development/e-commerce-websites": "From ₹" + websites[3].price,
        "digital-marketing/social-media-management": "Plans from ₹" + marketingPlans[0].price + " / month",
      } as Record<string, string>
    )[service.slug + "/" + item.slug] ??
    (["digital-marketing", "web-development"].includes(service.slug) ? "Custom quote" : service.price);
  const project = work.find((p) => p.slug === item.project);
  return (
    <main className="studio">
      <Structured path={"/services/" + service.slug + "/" + item.slug} />
      <Intro
        art={service.art}
        label={<Link href={"/services/" + service.slug}>← {service.name}</Link>}
        title={item.name}
        body={item.benefit}
      >
        <div className="actions">
          <Button href={href} />
          <TextLink href={"/pricing#" + service.slug}>Pricing</TextLink>
        </div>
      </Intro>
      <section className="surface">
        <div className="wrap section split">
          <div>
            <Label>Typical scope</Label>
            <h2>
              What you <em>get.</em>
            </h2>
            <ul className="checks">
              {item.includes.map((line) => (
                <li key={line}>
                  <Check />
                  {line}
                </li>
              ))}
            </ul>
            <div className="facts">
              <div>
                <small>Starting price</small>
                <strong>{price}</strong>
              </div>
              <div>
                <small>Estimated timing</small>
                <strong>{item.timing}</strong>
              </div>
            </div>
            <p className="fine">We confirm pricing and dates after reviewing your brief.</p>
          </div>
          {project && (
            <div>
              <Label>Related work</Label>
              <ProjectCard project={project} />
            </div>
          )}
        </div>
      </section>
      <FAQ items={service.faq} />
      <Callout href={href} />
    </main>
  );
}

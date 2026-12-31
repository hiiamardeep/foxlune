import { Structured } from "../../ui/structured";
import { pageMetadata } from "../../lib/seo";
import { RelatedGuide } from "../../blog/guides";
import Link from "next/link";
import { notFound } from "next/navigation";
import { quote, serviceBySlug, services, work } from "../../lib/studio";
import { Label, Intro, Button, Callout, FAQ, TextLink } from "../../ui/shared";
import { ProjectCard } from "../../ui/project";
import { OfferingList } from "../offerings";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const service = serviceBySlug((await params).slug) ?? notFound();
  return pageMetadata("/services/" + service.slug);
}

export default async function ServicePage({ params }: Props) {
  const service = serviceBySlug((await params).slug) ?? notFound();
  const href = quote(service.slug);
  return (
    <main className="studio">
      <Structured path={"/services/" + service.slug} />
      <Intro
        label={<Link href="/services">Services / {service.name}</Link>}
        title={service.heading}
        body={service.body}
        art={service.art}
      >
        <div className="actions">
          <Button href={href} />
          <TextLink href="#included">Explore scope</TextLink>
        </div>
      </Intro>
      <section className="surface" id="included">
        <div className="wrap section">
          <div className="section-heading">
            <div>
              <Label>{service.name}</Label>
              <h2>
                What we <em>offer.</em>
              </h2>
            </div>
            <div className="price-note">
              <strong>{service.price}</strong>
              <p>{service.timing}</p>
            </div>
          </div>
          <OfferingList service={service} />
          <p className="fine">
            Choose an offering to see deliverables and estimated timing. We confirm the final scope and
            schedule in your quote.
          </p>
          <TextLink href={"/pricing#" + service.slug}>See pricing options</TextLink>
        </div>
      </section>
      <section className="wrap section">
        <div className="section-heading">
          <h2>
            Related <em>work.</em>
          </h2>
          <TextLink href="/portfolio">All work</TextLink>
        </div>
        <div className="projects">
          {work
            .filter((p) => p.service === service.slug)
            .map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
        </div>
      </section>
      <div className="surface">
        <FAQ items={service.faq} />
      </div>
      <RelatedGuide service={service.slug} />
      <Callout href={href} />
    </main>
  );
}

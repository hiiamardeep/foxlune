import { getSite } from "../lib/public-site";
import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";

import { Intro, Label, ServiceCards, Callout, FAQ, TextLink } from "../ui/shared";
import { OfferingList } from "./offerings";

export const generateMetadata = () => pageMetadata("/services");

export default async function ServicesPage() {
  const { services, servicesFaq } = await getSite();
  return (
    <main className="studio">
      <Structured path={"/services"} />
      <Intro
        label="What we do"
        title={
          <>
            Our <em>services.</em>
          </>
        }
        body="Our digital marketing agency in Kozhikode helps you reach local customers, build websites and mobile apps, and follow up on enquiries. Start with one service or combine them in a single brief."
      />
      <div className="wrap below">
        <ServiceCards />
      </div>
      <section className="surface">
        <div className="wrap section">
          <Label>Explore by discipline</Label>
          <h2>
            All <em>services.</em>
          </h2>
          {services.map((s) => (
            <div key={s.slug} className="service-index rise">
              <div>
                <h3>{s.name}</h3>
                <TextLink href={"/services/" + s.slug}>View overview</TextLink>
              </div>
              <OfferingList service={s} compact />
            </div>
          ))}
        </div>
      </section>
      <FAQ items={servicesFaq} />
      <Callout />
    </main>
  );
}

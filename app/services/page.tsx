import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import { services } from "../lib/studio";
import { Intro, Label, ServiceCards, Callout, FAQ, TextLink } from "../ui/shared";
import { OfferingList } from "./offerings";

export const metadata = pageMetadata("/services");

export default function ServicesPage() {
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
      <FAQ
        items={[
          [
            "Which service should I start with?",
            "If people can’t find you, start with marketing. If visitors leave without enquiring, start with your website. If customers need repeat bookings on the go, explore a Flutter app. If follow-up takes too long, we can review your internal tools.",
          ],
          [
            "Can I combine services?",
            "Yes. Choose “More than one service” on the quote form and tell us about your goals. We’ll put the work in order and explain how each part is priced.",
          ],
          [
            "How much does a project cost?",
            "Digital marketing plans start at ₹5,999 a month. Landing pages start at ₹9,999. Integrations and custom software depend on the systems and work involved.",
          ],
        ]}
      />
      <Callout />
    </main>
  );
}

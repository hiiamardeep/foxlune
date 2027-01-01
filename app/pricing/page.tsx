import { getSite } from "../lib/public-site";
import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { quote } from "../lib/studio";
import { Button, Label, Intro, FAQ, TextLink } from "../ui/shared";

export const generateMetadata = () => pageMetadata("/pricing");

export default async function PricingPage() {
  const { marketingPlans, websites, services, pricingFaq } = await getSite();
  const custom = services.filter((s) => !["web-development", "digital-marketing"].includes(s.slug));
  return (
    <main className="studio">
      <Structured path={"/pricing"} />
      <Intro
        label="Pricing"
        title={
          <>
            Plan your <em>budget.</em>
          </>
        }
        body="Compare monthly marketing plans and website builds, or request an estimate for a Flutter app. We’ll confirm the scope, costs and schedule in writing before you commit."
      >
        <div className="filters jump">
          <a href="#digital-marketing">Marketing plans</a>
          <a href="#web-development">Websites</a>
          {custom.map((s) => (
            <a key={s.slug} href={"#" + s.slug}>
              {s.name}
            </a>
          ))}
        </div>
      </Intro>
      <section className="surface" id="digital-marketing">
        <div className="wrap section">
          <Label>Monthly plans</Label>
          <h2>
            Digital <em>marketing.</em>
          </h2>
          <div className="cards plans">
            {marketingPlans.map((p, i) => (
              <article className={"plan rise" + (i === 1 ? " popular" : "")} key={p.name}>
                <h3>{p.name}</h3>
                <div className="cost">
                  ₹{p.price}
                  <small> / month</small>
                </div>
                <ul className="checks">
                  {p.features.map((line) => (
                    <li key={line}>
                      <Check />
                      {line}
                    </li>
                  ))}
                </ul>
                <Button outline={i !== 1} href={quote("digital-marketing", p.name)}>
                  Choose plan
                </Button>
              </article>
            ))}
          </div>
          <p className="fine">Advertising spend is billed separately.</p>
        </div>
      </section>
      <section className="wrap section" id="web-development">
        <Label>One-time projects</Label>
        <h2>
          Web <em>development.</em>
        </h2>
        <div className="price-list">
          {websites.map((p) => (
            <Link href={quote("web-development", p.name + " package")} key={p.name}>
              <h3>{p.name}</h3>
              <span>{p.timing}</span>
              <strong>From ₹{p.price}</strong>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
        <p className="fine">Timelines are estimates. Domain registration and hosting are separate.</p>
        <TextLink href="/services/web-development">Explore website services</TextLink>
      </section>
      {custom.map((service, i) => {
        const flutter = service.slug === "mobile-app-development";
        return (
          <section key={service.slug} className={i % 2 === 0 ? "surface" : undefined} id={service.slug}>
            <div className="wrap section split">
              <div>
                <Label>{service.price}</Label>
                <h2>
                  {service.name}
                  <em>.</em>
                </h2>
              </div>
              <div>
                <p className="lead">{service.intro}</p>
                <div className="actions">
                  <Button href={quote(service.slug, flutter ? service.offerings[0]?.name : undefined)}>
                    {flutter ? "Request an app quote" : "Get a quote"}
                  </Button>
                  <TextLink href={"/services/" + service.slug}>View service</TextLink>
                </div>
              </div>
            </div>
          </section>
        );
      })}
      <FAQ items={pricingFaq} />
    </main>
  );
}

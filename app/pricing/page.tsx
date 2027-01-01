import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { marketingPlans, websites, quote } from "../lib/studio";
import { Button, Label, Intro, FAQ, TextLink } from "../ui/shared";

export const metadata = pageMetadata("/pricing");

export default function PricingPage() {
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
          <a href="#mobile-app-development">Flutter apps</a>
          <a href="#it-solutions">IT solutions</a>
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
      <section className="surface" id="it-solutions">
        <div className="wrap section split">
          <div>
            <Label>Custom pricing</Label>
            <h2>
              IT <em>solutions.</em>
            </h2>
          </div>
          <div>
            <p className="lead">
              Tell us which tools you use and what you want to automate. We’ll quote for the integration,
              testing and handover.
            </p>
            <Button href={quote("it-solutions")} />
          </div>
        </div>
      </section>
      <section className="wrap section split" id="mobile-app-development">
        <div>
          <Label>Custom pricing</Label>
          <h2>
            Flutter <em>apps.</em>
          </h2>
        </div>
        <div>
          <p className="lead">
            Tell us what people should do in your app, which platforms you need and what systems you already
            use. We’ll estimate design, development, testing and release separately.
          </p>
          <div className="actions">
            <Button href={quote("mobile-app-development", "Flutter App Development")}>
              Request an app quote
            </Button>
            <TextLink href="/services/mobile-app-development">Explore Flutter services</TextLink>
          </div>
        </div>
      </section>
      <FAQ
        items={[
          [
            "Can I request a smaller project?",
            "Yes. Select a service and describe the task. We can quote separately for a specific issue, such as a slow website or an outdated Google listing.",
          ],
          [
            "How do I choose a marketing plan?",
            "Digital Starter covers regular posting. Business Growth adds video and local search. Growth Plus adds paid campaign management and lead tracking.",
          ],
          [
            "Do I need to know my budget?",
            "No. Select “Not sure yet” and explain what you need. We can suggest a starting point.",
          ],
        ]}
      />
    </main>
  );
}

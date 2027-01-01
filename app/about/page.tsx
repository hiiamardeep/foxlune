import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import { Button, Label, Process, Callout, TextLink } from "../ui/shared";
export const generateMetadata = () => pageMetadata("/about");
export default function AboutPage() {
  return (
    <main className="studio">
      <Structured path={"/about"} />
      <section className="hero about">
        <div className="hero-scene" aria-hidden />
        <div className="wrap hero-body">
          <div className="hero-copy">
            <Label>About Foxlune</Label>
            <h1>
              Rooted in
              <br />
              <em>Kozhikode.</em>
            </h1>
            <p className="lead">
              We’re a digital agency in Kerala helping small businesses and startups attract customers and
              look after them online.
            </p>
            <Button href="/portfolio">Explore our work</Button>
          </div>
        </div>
      </section>
      <section className="surface">
        <div className="wrap section split">
          <div>
            <Label>Our approach</Label>
            <h2>
              One team, <br />
              <em>four disciplines.</em>
            </h2>
          </div>
          <div>
            <p className="lead">
              Someone sees your post, visits your website and asks for a quote. What happens next?
            </p>
            <p className="copy">
              At Foxlune, we work on each step of that journey. We plan the campaign, build the website or
              mobile app and connect the form to your team’s tools so someone can follow up.
            </p>
            <p className="copy">
              We agree on a budget up front and choose a practical way to measure the work, from bookings and
              enquiries to time saved on a daily task.
            </p>
            <TextLink href="/industries">Industries we work with</TextLink>
          </div>
        </div>
      </section>
      <Process />
      <Callout />
    </main>
  );
}

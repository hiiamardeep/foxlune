import { getSite } from "./lib/public-site";
import { Structured } from "./ui/structured";
import { pageMetadata } from "./lib/seo";
import { Guides } from "./blog/guides";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button, Label, ServiceCards, Process, Callout, TextLink } from "./ui/shared";
import { ProjectCard } from "./ui/project";

export const generateMetadata = () => pageMetadata("/");

export default async function HomePage() {
  const { work, testimonials } = await getSite();
  return (
    <main className="studio">
      <Structured path={"/"} />
      <section className="hero">
        <div className="hero-scene" aria-hidden />
        <div className="wrap hero-body">
          <div className="hero-copy">
            <Label>Digital agency in Kozhikode</Label>
            <h1>
              Digital growth,
              <br />
              by <em>design.</em>
            </h1>
            <p className="lead">
              We build websites and Flutter apps, run local marketing campaigns and connect the tools that
              keep Kerala businesses moving.
            </p>
            <div className="actions">
              <Button>Start a project</Button>
              <Link className="pill outline-btn" href="/portfolio">
                View our work <ArrowRight />
              </Link>
            </div>
          </div>
          <a href="#services" className="scroll">
            <ArrowDown size={16} /> Scroll to explore
          </a>
        </div>
      </section>
      <section className="surface" id="services">
        <div className="wrap section">
          <div className="section-heading">
            <div>
              <Label>What we do</Label>
              <h2>
                Our <em>services.</em>
              </h2>
            </div>
            <TextLink href="/services">All services</TextLink>
          </div>
          <ServiceCards />
        </div>
      </section>
      {work.length > 0 && (
        <section className="wrap section">
          <div className="section-heading">
            <div>
              <Label>Portfolio</Label>
              <h2>
                Selected <em>work.</em>
              </h2>
            </div>
            <TextLink href="/portfolio">All projects</TextLink>
          </div>
          <div className="projects">
            {work.slice(0, 2).map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}
      <div className="surface">
        <Process />
      </div>
      {testimonials.length > 0 && (
        <section className="wrap section reviews">
          <Label>Client feedback</Label>
          <h2>
            In their <em>words.</em>
          </h2>
          <div>
            {testimonials.map((t, i) => (
              <figure key={i}>
                <blockquote>“{t.quote}”</blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  {t.company && <span>{t.company}</span>}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
      <Guides />
      <Callout />
    </main>
  );
}

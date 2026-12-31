import { Structured } from "../../ui/structured";
import { pageMetadata } from "../../lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { quote, work, serviceBySlug } from "../../lib/studio";
import { Artwork } from "../../ui/project";
import { Button, Label, TextLink } from "../../ui/shared";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => work.map(({ slug }) => ({ slug }));

async function projectFor({ params }: Props) {
  const { slug } = await params;
  return work.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const project = await projectFor(props);
  return pageMetadata("/portfolio/" + project.slug);
}

export default async function ProjectPage(props: Props) {
  const project = await projectFor(props);
  const service = serviceBySlug(project.service)!;
  return (
    <main className="studio">
      <Structured path={"/portfolio/" + project.slug} />
      <div className="wrap">
        <Link className="back" href="/portfolio">
          <ArrowLeft size={17} /> All work
        </Link>
        <section className="feature split">
          <div>
            <Label>Concept · {project.type}</Label>
            <h1>
              {project.name}
              <em>.</em>
            </h1>
            <p className="lead">{project.task}</p>
            <Button href={quote(project.service, project.name + " concept")}>Start a similar project</Button>
          </div>
          <Artwork project={project} />
        </section>
        <section className="section split top-rule">
          <div>
            <Label>Design approach</Label>
            <h2>
              The <em>idea.</em>
            </h2>
            <p className="copy">{project.idea}</p>
          </div>
          <div>
            <h3>Proposed deliverables</h3>
            <ul className="checks">
              {project.details.map((line) => (
                <li key={line}>
                  <Check />
                  {line}
                </li>
              ))}
            </ul>
            <h3>What to measure</h3>
            <p className="copy">{project.measure}</p>
            <TextLink href={"/services/" + service.slug}>Explore {service.name}</TextLink>
          </div>
        </section>
      </div>
    </main>
  );
}

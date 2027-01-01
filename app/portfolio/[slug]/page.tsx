import { projectChoice } from "../../lib/catalogue";
import { getSite } from "../../lib/public-site";
import { Structured } from "../../ui/structured";
import { pageMetadata } from "../../lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { quote } from "../../lib/studio";
import { Artwork } from "../../ui/project";
import { Button, Label, TextLink } from "../../ui/shared";

type Props = { params: Promise<{ slug: string }> };

async function projectFor({ params }: Props) {
  const { slug } = await params;
  return (await getSite()).work.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const project = await projectFor(props);
  return pageMetadata("/portfolio/" + project.slug);
}

export default async function ProjectPage(props: Props) {
  const project = await projectFor(props);
  const service = (await getSite()).services.find((s) => s.slug === project.service)!;
  return (
    <main className="studio">
      <Structured path={"/portfolio/" + project.slug} />
      <div className="wrap">
        <Link className="back" href="/portfolio">
          <ArrowLeft size={17} /> All work
        </Link>
        <section className="feature split">
          <div>
            <Label>
              {project.concept === false ? "Client work" : "Concept"} · {project.type}
            </Label>
            <h1>
              {project.name}
              <em>.</em>
            </h1>
            <p className="lead">{project.task}</p>
            <Button href={quote(project.service, projectChoice(project))}>Start a similar project</Button>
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
            <h3>{project.concept === false ? "Deliverables" : "Proposed deliverables"}</h3>
            <ul className="checks">
              {project.details.map((line) => (
                <li key={line}>
                  <Check />
                  {line}
                </li>
              ))}
            </ul>
            <h3>{project.concept === false ? "Outcome" : "What to measure"}</h3>
            <p className="copy">{project.measure}</p>
            <TextLink href={"/services/" + service.slug}>Explore {service.name}</TextLink>
          </div>
        </section>
      </div>
    </main>
  );
}

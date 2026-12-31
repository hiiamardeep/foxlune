import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { articles, readingTime } from "../../lib/articles";
import { pageMetadata } from "../../lib/seo";
import { Structured } from "../../ui/structured";
import { Label, TextLink } from "../../ui/shared";
import { Cover, Guides } from "../guides";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));
async function articleFor({ params }: Props) {
  const { slug } = await params;
  return articles.find((article) => article.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  return pageMetadata("/blog/" + (await articleFor(props)).slug);
}
export default async function Post(props: Props) {
  const article = await articleFor(props);
  const { slug, title, topic, service, offering, published, sections } = article;
  return (
    <main className="studio">
      <Structured path={"/blog/" + slug} />
      <article className="wrap guide">
        <Link className="back" href="/blog">
          <ArrowLeft size={18} />
          All articles
        </Link>
        <header>
          <Label>{topic}</Label>
          <h1>{title}</h1>
          <p>
            By Foxlune ·{" "}
            <time dateTime={published}>
              {new Date(published).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Kolkata",
              })}
            </time>{" "}
            · {readingTime(article)}
          </p>
        </header>
        <Cover article={article} large />
        <div className="guide-body">
          <nav aria-label="In this guide">
            <Label>In this guide</Label>
            {sections.map((section, i) => (
              <a href={"#part-" + (i + 1)} key={section.title}>
                {section.title}
              </a>
            ))}
          </nav>
          <div>
            <p className="lead">{article.lead}</p>
            {sections.map((section, i) => (
              <section key={section.title} id={"part-" + (i + 1)}>
                <h2>{section.title}</h2>
                {section.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </section>
            ))}
            <aside>
              <Label>Try this</Label>
              <p>{article.takeaway}</p>
              <TextLink
                href={
                  service === "web-development"
                    ? "/pricing#web-development"
                    : "/services/" + service + "/" + offering
                }
              >
                {article.link}
              </TextLink>
            </aside>
          </div>
        </div>
      </article>
      <div className="surface">
        <Guides exclude={slug} />
      </div>
    </main>
  );
}

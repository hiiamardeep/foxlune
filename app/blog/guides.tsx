import { getSite } from "../lib/public-site";
import { imagePath } from "../lib/catalogue";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { readingTime, type Article } from "../lib/articles";
import { Label, TextLink } from "../ui/shared";

export function Cover({ article, large = false }: { article: Article; large?: boolean }) {
  return (
    <Image
      src={imagePath(article.image, "jpg")}
      width={1024}
      height={506}
      unoptimized
      preload={large}
      alt={article.alt}
    />
  );
}
export async function Cards({ exclude, limit }: { exclude?: string; limit?: number }) {
  return (
    <div className={"guide-grid" + (exclude ? " pair-guides" : "")}>
      {(await getSite()).articles
        .filter((article) => article.slug !== exclude)
        .slice(0, limit)
        .map((article) => (
          <Link key={article.slug} className="guide-card" href={"/blog/" + article.slug}>
            <div>
              <Cover article={article} />
              <span className="round">
                <ArrowUpRight />
              </span>
            </div>
            <span className="guide-info">
              {article.topic} <small>{readingTime(article)}</small>
            </span>
            <h3>{article.title}</h3>
            <p>{article.description}</p>
          </Link>
        ))}
    </div>
  );
}
export async function Guides({ exclude }: { exclude?: string }) {
  if (!(await getSite()).articles.some((a) => a.slug !== exclude)) return null;
  return (
    <section className="wrap section">
      <div className="section-heading">
        <div>
          <Label>From the blog</Label>
          <h2>
            {exclude ? "Keep" : "Business"} <em>{exclude ? "reading." : "guides."}</em>
          </h2>
        </div>
        <TextLink href="/blog">All articles</TextLink>
      </div>
      <Cards exclude={exclude} limit={exclude ? 2 : 3} />
    </section>
  );
}
export async function RelatedGuide({ service }: { service: string }) {
  const { articles } = await getSite();
  const article = articles.find((a) => a.service === service);
  return article ? (
    <aside className="wrap guide-related">
      <Label>From the blog</Label>
      <TextLink href={"/blog/" + article.slug}>{article.title}</TextLink>
    </aside>
  ) : null;
}

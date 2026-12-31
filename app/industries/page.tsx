import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import { industries } from "../lib/studio";
import { Label, Intro, Callout, TextLink } from "../ui/shared";
export const metadata = pageMetadata("/industries");
export default function IndustriesPage() {
  return (
    <main className="studio">
      <Structured path={"/industries"} />
      <Intro
        label="Industries"
        title={
          <>
            Who we <em>help.</em>
          </>
        }
        body="From a first restaurant booking to a property viewing, we build around the next step your customer needs to take."
      />
      <section className="wrap below">
        {industries.map(([name, body, slug], i) => (
          <article key={name} className="industry rise">
            <Label>0{i + 1}</Label>
            <h3>{name}</h3>
            <p>{body}</p>
            {slug ? (
              <TextLink href={"/portfolio/" + slug}>View concept</TextLink>
            ) : (
              <TextLink href="/contact">Get a quote</TextLink>
            )}
          </article>
        ))}
      </section>
      <Callout />
    </main>
  );
}

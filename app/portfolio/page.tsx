import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import { Callout, Intro } from "../ui/shared";
import Gallery from "./gallery";

export const metadata = pageMetadata("/portfolio");

export default function PortfolioPage() {
  return (
    <main className="studio">
      <Structured path={"/portfolio"} />
      <Intro
        label="Portfolio"
        title={
          <>
            Our <em>work.</em>
          </>
        }
        body="Six concept projects for businesses in Kerala. Explore the brief, the design and how we’d measure success for each one."
      />
      <section className="wrap below" aria-label="Portfolio concepts">
        <Gallery />
      </section>
      <Callout />
    </main>
  );
}

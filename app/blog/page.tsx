import { pageMetadata } from "../lib/seo";
import { Structured } from "../ui/structured";
import { Intro, Callout } from "../ui/shared";
import { Cards } from "./guides";

export const generateMetadata = () => pageMetadata("/blog");
export default function Blog() {
  return (
    <main className="studio">
      <Structured path="/blog" />
      <Intro
        label="The Foxlune blog"
        title={
          <>
            Small business <em>guides.</em>
          </>
        }
        body="Practical advice from our Kozhikode studio on finding local customers, budgeting for a website and keeping up with enquiries."
      />
      <section className="wrap guide-list" aria-label="Articles">
        <Cards />
      </section>
      <Callout />
    </main>
  );
}

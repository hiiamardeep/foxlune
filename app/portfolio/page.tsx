import { getSite } from "../lib/public-site";
import { Structured } from "../ui/structured";
import { pageMetadata } from "../lib/seo";
import { Callout, Intro } from "../ui/shared";
import Gallery from "./gallery";

export const generateMetadata = () => pageMetadata("/portfolio");

export default async function PortfolioPage() {
  const { services, work } = await getSite();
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
        body="Explore our work for Kerala businesses, from the original brief to the design and results."
      />
      <section className="wrap below" aria-label="Portfolio projects">
        <Gallery services={services.map(({ slug, name }) => ({ slug, name }))} work={work} />
      </section>
      <Callout />
    </main>
  );
}

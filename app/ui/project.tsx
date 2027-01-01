import { imagePath } from "../lib/catalogue";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChartNoAxesCombined, HeartPulse, Plus, ShoppingBag } from "lucide-react";
import type { Project } from "../lib/studio";

export function Artwork({ project }: { project: Project }) {
  const { art, name } = project;
  return (
    <div aria-hidden className={"artwork " + art}>
      {art === "courtly" ? (
        <div className="court-demo">
          <div className="court-phone">
            <b>◈ Courtly</b>
            <strong>Book a court</strong>
            <div className="court-photo">
              <i />
            </div>
            <b>Indoor court 02</b>
            <span>Today · Badminton</span>
            <div className="court-times">
              <span>5 pm</span>
              <span>6 pm</span>
              <span>7 pm</span>
            </div>
            <strong>Reserve court ↗</strong>
          </div>
        </div>
      ) : art === "tide" ? (
        <div className="mini-site">
          <Image src="/images/tide.webp" alt="" fill unoptimized />
          <div className="mini-nav">
            <b>P&amp;T</b>
            <span>Menu　 Our story　 Visit</span>
          </div>
          <div className="mini-head">
            Pepper
            <br />
            <i>&amp; Tide</i>
          </div>
          <span className="mini-button">Book a table</span>
        </div>
      ) : art === "fold" ? (
        <div className="mini-site">
          <div className="mini-nav">
            <b>▨ Fold</b>
            <span>Overview　 Orders　 Inventory</span>
          </div>
          <strong>Order overview</strong>
          <div className="chart">
            <span>
              <ShoppingBag /> Open orders <b>24</b>
            </span>
            <span>
              <ChartNoAxesCombined /> In transit <b>86</b>
            </span>
          </div>
          <div className="bars">
            {[32, 27, 46, 60, 38, 50, 67, 62, 83, 55, 65, 87, 81, 100].map((n, i) => (
              <span style={{ height: n + "%" }} key={i} />
            ))}
          </div>
        </div>
      ) : art === "mira" ? (
        <div className="mini-site">
          <div className="mini-nav">
            <b>
              <HeartPulse /> Mira
            </b>
            <span>Services　 Specialists　 Visit us</span>
          </div>
          <Plus strokeWidth={5} className="cross" />
          <div className="mini-head">
            Care close
            <br />
            to home.
          </div>
          <span className="mini-button">Book a visit</span>
        </div>
      ) : (
        <>
          <Image src={imagePath(art)} alt="" fill unoptimized />
          {art === "aara" && (
            <div className="campaign">
              aara<small>THE LINEN EDIT</small>
            </div>
          )}
          {art === "nila" && (
            <div className="estate">
              NILA <small>ESTATES</small>
            </div>
          )}
          {art === "canvas" && (
            <div className="academy">
              {name}
              <span>Explore courses ↗</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link className="project rise" href={"/portfolio/" + project.slug}>
      <Artwork project={project} />
      <div className="project-title">
        <div>
          <h3>{project.name}</h3>
          <p>
            {project.type} <span>·</span> {project.concept === false ? "Client work" : "Concept"}
          </p>
        </div>
        <span className="round">
          <ArrowUpRight />
        </span>
      </div>
    </Link>
  );
}

"use client";

import { useState } from "react";
import { services, work } from "../lib/studio";
import { ProjectCard } from "../ui/project";

export default function Gallery() {
  const [active, setActive] = useState("all");
  const filtered = work.filter((p) => active === "all" || p.service === active);
  return (
    <>
      <div className="filters" role="group" aria-label="Filter work by service">
        {[{ name: "All work", slug: "all" }, ...services].map((s) => (
          <button key={s.slug} aria-pressed={active === s.slug} onClick={() => setActive(s.slug)}>
            {s.name}
          </button>
        ))}
      </div>
      <div className="projects" aria-live="polite">
        {filtered.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </>
  );
}

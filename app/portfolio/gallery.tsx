"use client";

import { useState } from "react";
import type { Project } from "../lib/studio";
import { ProjectCard } from "../ui/project";

export default function Gallery({
  services,
  work,
}: {
  services: { slug: string; name: string }[];
  work: Project[];
}) {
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
        {!filtered.length && <p>There are no published projects in this category yet.</p>}
        {filtered.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </>
  );
}

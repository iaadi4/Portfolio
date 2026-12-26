"use client";

import Image from "next/image";
import { useState } from "react";
import Dot from "@/components/Dot";
import { ArrowIcon } from "@/components/icons";
import ProjectArt from "@/components/ProjectArt";
import type { Project } from "@/lib/data";

function Icon({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      unoptimized={src.endsWith(".svg")}
      className="mark"
    />
  );
}

function Name({ project }: { project: Project }) {
  return (
    <>
      <Icon src={project.icon} />
      <a href={project.href} className="row-link">
        {project.title}
        <ArrowIcon />
      </a>
      {project.extra && (
        <a
          href={project.extra.href}
          className="chip"
          aria-label={`${project.title} ${project.extra.name}`}
        >
          {project.extra.label}
        </a>
      )}
    </>
  );
}

/** The same projects two ways: a list to scan, or a grid with more detail. */
export default function Work({ projects, allHref }: { projects: Project[]; allHref: string }) {
  const [view, setView] = useState<"list" | "grid">("list");

  return (
    <section id="work" aria-labelledby="work-title" className="section">
      <div className="section-head">
        <h2 id="work-title" className="label">
          Selected work
        </h2>
        <div className="flex items-center gap-1">
          <a href={allHref} className="more" aria-label="All projects on GitHub">
            All
          </a>
          <div role="group" aria-label="Layout" className="js-only flex gap-0.5">
            {(["list", "grid"] as const).map((option) => (
              <button
                key={option}
                type="button"
                className="more capitalize"
                aria-pressed={view === option}
                onClick={() => setView(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === "list" ? (
        <ul>
          {projects.map((project) => (
            <li key={project.title} className="row">
              <span className="row-main">
                <Name project={project} />
              </span>
              <span className="row-note">
                {project.live && <Dot label="Live" />}
                {project.note}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-3 grid gap-x-6 gap-y-9 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.title} className="card">
              <div className="shot">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 320px, 100vw"
                    className="object-cover object-top"
                  />
                ) : (
                  project.art && <ProjectArt kind={project.art} />
                )}
              </div>
              <p className="row-main mt-3.5">
                <Name project={project} />
                {project.live && <Dot label="Live" />}
              </p>
              <p className="mt-1.5 text-sm leading-[1.6] text-pretty text-muted">
                {project.description}
              </p>
              <p className="mt-2 text-[0.8125rem] text-muted">{project.tech.join(", ")}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

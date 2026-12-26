"use client";

import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useState } from "react";
import Dot from "@/components/Dot";
import { ArrowIcon, PlusIcon } from "@/components/icons";
import ProjectArt from "@/components/ProjectArt";
import { slug, type Project } from "@/lib/data";

/**
 * A list to scan. Each row opens to show the project, one at a time. A row
 * also answers to its name in the address bar: /#inklink opens InkLink.
 */
export default function Work({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState<string | null>(projects[0]?.title ?? null);
  const [jump, setJump] = useState<string | null>(null); // a row to scroll to once it has opened
  const base = useId();

  useEffect(() => {
    function follow() {
      const id = decodeURIComponent(location.hash.slice(1));
      const project = projects.find((p) => slug(p.title) === id);
      if (!project) return;
      setOpen(project.title);
      setJump(id);
    }
    const first = requestAnimationFrame(follow);
    window.addEventListener("hashchange", follow);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", follow);
    };
  }, [projects]);

  // The rows above may have just closed, so the browser's own scroll landed
  // in the wrong place. While `jump` is set nothing animates: scroll again.
  useLayoutEffect(() => {
    if (!jump) return;
    document.getElementById(jump)?.scrollIntoView();
    const frame = requestAnimationFrame(() => setJump(null));
    return () => cancelAnimationFrame(frame);
  }, [jump]);

  return (
    <ul className="folds" data-instant={jump ? "" : undefined}>
      {projects.map((project, i) => {
        const isOpen = open === project.title;
        const panel = `${base}-${i}`;
        return (
          <li
            key={project.title}
            id={slug(project.title)}
            className="fold"
            data-open={isOpen || undefined}
          >
            <h3>
              <button
                type="button"
                className="row fold-head"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : project.title)}
              >
                <span className="row-main">
                  <Image
                    src={project.icon}
                    alt=""
                    width={16}
                    height={16}
                    unoptimized={project.icon.endsWith(".svg")}
                    className="mark"
                  />
                  {project.title}
                </span>
                <span className="row-note">
                  {project.live && <Dot label="Live" />}
                  {project.note}
                </span>
                <PlusIcon className="fold-mark js-only" />
              </button>
            </h3>

            <div id={panel} className="fold-body">
              <div className="fold-clip">
                <div className="peek">
                  <a href={project.href} className="shot" tabIndex={-1} aria-hidden="true">
                    {project.image ? (
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 300px, 100vw"
                        className="object-cover object-top"
                        priority={i === 0}
                      />
                    ) : (
                      project.art && <ProjectArt kind={project.art} />
                    )}
                  </a>
                  <div className="peek-text">
                    <p>{project.description}</p>
                    <p className="peek-tech">{project.tech.join(", ")}</p>
                    <p className="peek-links">
                      <a href={project.href} className="button">
                        {project.live ? "Visit site" : "View code"}
                        <ArrowIcon />
                      </a>
                      {project.extra && (
                        <a
                          href={project.extra.href}
                          className="button button-quiet"
                          aria-label={`${project.title} ${project.extra.name}`}
                        >
                          {project.extra.label}
                          <ArrowIcon />
                        </a>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

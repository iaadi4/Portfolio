import Image from "next/image";
import Dot from "@/components/Dot";
import Flow from "@/components/Flow";
import { ArrowIcon } from "@/components/icons";
import { slug, type Project } from "@/lib/data";

/**
 * Every project with a drawing of how it works. Each one answers to its name
 * in the address bar: /#inklink scrolls to InkLink.
 */
export default function Work({ projects }: { projects: Project[] }) {
  return (
    <ul className="projects">
      {projects.map((project) => (
        <li key={project.title} id={slug(project.title)} className="project">
          <div className="project-text">
            <h3 className="project-name">
              <Image
                src={project.icon}
                alt=""
                width={16}
                height={16}
                unoptimized={project.icon.endsWith(".svg")}
                className="mark"
              />
              {project.title}
              {project.live && <Dot label="Live" />}
            </h3>
            <p className="project-about">{project.description}</p>
            <p className="project-foot">
              <span>{project.tech.join(", ")}</span>
              <span className="project-links">
                <a href={project.href} className="more">
                  <span>
                    <span className="sr-only">{project.title}: </span>
                    {project.live ? "Visit site" : "View code"}
                  </span>
                  <ArrowIcon />
                </a>
                {project.extra && (
                  <a href={project.extra.href} className="more">
                    <span>
                      <span className="sr-only">{project.title}: </span>
                      {project.extra.label}
                    </span>
                    <ArrowIcon />
                  </a>
                )}
              </span>
            </p>
          </div>
          <Flow flow={project.flow} />
        </li>
      ))}
    </ul>
  );
}

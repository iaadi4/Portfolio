import Image from "next/image";
import { ArrowIcon } from "@/components/icons";
import type { Project } from "@/lib/data";

export default function ProjectCard({ project }: { project: Project }) {
  const wide = Boolean(project.steps);

  return (
    <li
      className={`panel flex flex-col overflow-hidden ${
        wide ? "md:col-span-2 lg:grid lg:grid-cols-[5fr_6fr]" : ""
      }`}
    >
      <div
        className={`flex items-end overflow-hidden pt-8 pl-8 sm:pt-10 sm:pl-10 ${wide ? "lg:order-last" : ""}`}
        style={{ background: project.stage }}
      >
        <div
          className="relative aspect-[16/10] w-full overflow-hidden rounded-tl-xl shadow-[0_12px_40px_rgb(24_24_27/0.22)]"
        >
          <Image
            src={project.image}
            alt={`${project.title} home page`}
            fill
            sizes={wide ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 768px) 500px, 100vw"}
            className="object-cover object-top"
          />
        </div>
      </div>

      <div className={`flex flex-1 flex-col p-6 sm:p-8 ${wide ? "lg:p-10" : ""}`}>
        <h3 className="flex items-baseline justify-between gap-4 text-2xl font-semibold tracking-tight">
          {project.title}
          <span className="text-base font-normal tracking-normal text-muted tabular-nums">
            {project.year}
          </span>
        </h3>
        <p className="mt-3 text-pretty">{project.description}</p>

        {project.steps && (
          <ol className="steps mt-6">
            {project.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}

        <p className="mt-5 mb-6 text-sm text-muted">Built with {project.tech.join(", ")}</p>
        <ul className="mt-auto flex flex-wrap gap-2.5">
          {project.links.map((l, i) => (
            <li key={l.href}>
              <a
                className={`button ${i === 0 ? "button-dark" : ""}`}
                href={l.href}
                aria-label={`${l.label}: ${project.title}`}
              >
                {l.label}
                {i === 0 && <ArrowIcon />}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

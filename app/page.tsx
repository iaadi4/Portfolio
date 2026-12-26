import Image from "next/image";
import { ArrowIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons";
import CodeChefIcon from "@/components/icons/CodeChefIcon";
import CodeforcesIcon from "@/components/icons/CodeforcesIcon";
import LeetCodeIcon from "@/components/icons/LeetCodeIcon";
import CopyEmail from "@/components/CopyEmail";
import GitHubCalendar from "@/components/GitHubCalendar";
import ProjectCard from "@/components/ProjectCard";
import Timeline from "@/components/Timeline";
import ToolFilter from "@/components/ToolFilter";
import { buildFilter } from "@/lib/bloom";
import { AVATAR, BLOOM_ARTICLE, DATA, EMAIL, SITE_URL, TOOLS } from "@/lib/data";

const NAV = [
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#writing", label: "Writing" },
];

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  X: XIcon,
  LeetCode: LeetCodeIcon,
  Codeforces: CodeforcesIcon,
  CodeChef: CodeChefIcon,
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: DATA.name,
  url: SITE_URL,
  image: AVATAR,
  email: `mailto:${EMAIL}`,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "Draviya", url: "https://draviya.com" },
  affiliation: { "@type": "CollegeOrUniversity", name: "IIIT Ranchi" },
  knowsAbout: TOOLS,
  sameAs: DATA.profiles.map((p) => p.href),
};

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-24 scroll-mt-24 sm:mt-32">
      <h2
        id={`${id}-title`}
        className="mb-8 text-[clamp(1.75rem,4vw,2.25rem)] font-semibold tracking-[-0.025em]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Small drawings for the two articles: header lines, and a set of bits. */
function HeadersArt() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col justify-center gap-2.5 px-8">
      {[
        ["28%", "44%"],
        ["40%", "22%"],
        ["22%", "58%"],
        ["34%", "36%"],
      ].map(([key, value]) => (
        <div key={key} className="flex gap-2.5">
          <span className="h-3 rounded-[3px] bg-on" style={{ width: key }} />
          <span className="h-3 rounded-[3px] bg-on-soft" style={{ width: value }} />
        </div>
      ))}
    </div>
  );
}

function BitsArt() {
  return (
    <div
      aria-hidden="true"
      className="grid h-full grid-cols-12 content-center justify-center gap-1.5 px-8"
    >
      {buildFilter(TOOLS)
        .slice(32, 68)
        .map((bit, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[18%] ${bit === -1 ? "bg-white" : "bg-on"}`}
          />
        ))}
    </div>
  );
}

const ARTICLE_ART = [HeadersArt, BitsArt];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="sticky top-0 z-10 border-b border-edge bg-paper/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 font-semibold">
            <Image
              src={AVATAR}
              alt=""
              width={36}
              height={36}
              priority
              className="size-9 rounded-[10px]"
            />
            {DATA.name}
          </a>
          <div className="flex items-center gap-6">
            <nav aria-label="Sections" className="max-md:hidden">
              <ul className="flex gap-6">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="block py-2 text-muted hover:text-ink">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <a href="#contact" className="button">
              Contact
            </a>
          </div>
        </div>
      </header>

      <main id="main" className="wrap">
        <div
          id="top"
          className="grid scroll-mt-20 items-center gap-x-16 gap-y-12 pt-12 sm:pt-16 lg:grid-cols-[1fr_28rem] lg:pt-14"
        >
          <div>
            <h1 className="text-[clamp(2.375rem,6.4vw,4rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance">
              {DATA.headline}
            </h1>
            <p className="mt-6 max-w-[50ch] text-lg text-pretty text-muted">{DATA.bio}</p>
            <ul className="mt-8 flex flex-wrap gap-2.5">
              <li>
                <a className="button button-primary" href={`mailto:${EMAIL}`}>
                  Email me
                </a>
              </li>
              {DATA.profiles.slice(0, 3).map((p) => {
                const Icon = ICONS[p.label];
                return (
                  <li key={p.label}>
                    <a className="button" href={p.href} rel="me">
                      <Icon size={17} />
                      {p.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
          <ToolFilter tools={TOOLS} articleHref={BLOOM_ARTICLE} />
        </div>

        <Section id="experience" title="Experience and education">
          <Timeline roles={DATA.experience} education={DATA.education} />
        </Section>

        <Section id="projects" title="Projects">
          <ul className="grid gap-5 md:grid-cols-2">
            {DATA.projects.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </ul>

          <h3 className="mt-16 mb-6 text-xl font-semibold tracking-tight">Smaller builds</h3>
          <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
            {DATA.moreProjects.map((project) => (
              <li key={project.title} className="border-t-2 border-on-soft pt-4">
                <h4 className="font-semibold">
                  <a
                    className="flex items-center justify-between hover:text-on"
                    href={project.href}
                  >
                    {project.title}
                    <ArrowIcon />
                  </a>
                </h4>
                <p className="mt-2 text-[0.9375rem] text-pretty text-muted">
                  {project.description}
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="writing" title="Writing">
          <ul className="grid gap-5 md:grid-cols-2">
            {DATA.writing.map((post, i) => {
              const Art = ARTICLE_ART[i % ARTICLE_ART.length];
              return (
                <li key={post.href}>
                  <a
                    href={post.href}
                    className="panel group flex h-full flex-col overflow-hidden transition-colors hover:border-muted"
                  >
                    <div className="h-44 bg-off">
                      <Art />
                    </div>
                    <div className="flex flex-1 flex-col p-6 sm:p-8">
                      <h3 className="text-xl font-semibold tracking-tight text-balance group-hover:text-on">
                        {post.title}
                      </h3>
                      <p className="mt-3 mb-5 text-pretty text-muted">{post.summary}</p>
                      <p className="mt-auto flex items-center justify-between text-sm text-muted">
                        {post.date}, on Medium
                        <ArrowIcon />
                      </p>
                    </div>
                  </a>
                </li>
              );
            })}
          </ul>
        </Section>

        <Section id="tools" title="Tools">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8 md:grid-cols-3 lg:grid-cols-5">
            {DATA.skills.map((s) => (
              <div key={s.group}>
                <dt className="border-b border-edge pb-3 font-semibold">{s.group}</dt>
                {s.items.map((item) => (
                  <dd key={item} className="mt-2.5 text-muted">
                    {item}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </Section>

        <Section id="activity" title="Activity">
          <GitHubCalendar />
        </Section>

        <section
          id="contact"
          aria-labelledby="contact-title"
          className="contact mt-24 scroll-mt-24 rounded-[1.25rem] px-6 py-12 sm:mt-32 sm:px-12 sm:py-16"
        >
          <h2
            id="contact-title"
            className="max-w-[18ch] text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance"
          >
            Have a hard backend problem? Write to me.
          </h2>
          <p className="mt-5 text-lg break-words">
            <a className="underline decoration-white/50 underline-offset-4 hover:decoration-white" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <a className="button" style={{ color: "var(--color-on)" }} href={`mailto:${EMAIL}`}>
              Email me
            </a>
            <CopyEmail email={EMAIL} />
          </div>
        </section>
      </main>

      <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-10">
        <p className="text-muted">{DATA.name}</p>
        <ul className="-mx-2.5 flex flex-wrap">
          {DATA.profiles.map((p) => {
            const Icon = ICONS[p.label];
            return (
              <li key={p.label}>
                <a
                  className="flex size-11 items-center justify-center text-muted hover:text-ink"
                  href={p.href}
                  rel="me"
                  aria-label={p.label}
                  title={p.label}
                >
                  <Icon size={19} />
                </a>
              </li>
            );
          })}
        </ul>
      </footer>
    </>
  );
}

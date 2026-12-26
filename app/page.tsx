import Image from "next/image";
import BitField from "@/components/BitField";
import type { Command } from "@/components/CommandMenu";
import CopyEmail from "@/components/CopyEmail";
import Dot from "@/components/Dot";
import GitHubCalendar from "@/components/GitHubCalendar";
import Header from "@/components/Header";
import ToolFilter from "@/components/ToolFilter";
import Work from "@/components/Work";
import { ArrowIcon } from "@/components/icons";
import {
  AVATAR,
  BLOOM_ARTICLE,
  DATA,
  EMAIL,
  GITHUB_USER,
  SITE_URL,
  SOURCE,
  TOOLS,
  slug,
  type Role,
} from "@/lib/data";

const { profiles } = DATA;

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: DATA.name,
  url: SITE_URL,
  image: AVATAR,
  email: `mailto:${EMAIL}`,
  jobTitle: "Software Engineer",
  worksFor: { "@type": "Organization", name: "Draviya", url: "https://draviya.com" },
  affiliation: { "@type": "CollegeOrUniversity", name: DATA.education.school },
  knowsAbout: TOOLS,
  sameAs: Object.values(profiles),
};

/** What the menu can find: every section, project and link on the page. */
const commands: Command[] = [
  ...["Work", "Experience", "Education", "Writing", "Stack", "Activity", "Contact"].map(
    (label) => ({ group: "Go to", label, href: `#${label.toLowerCase()}` })
  ),
  ...DATA.projects.map((project) => ({
    group: "Projects",
    label: project.title,
    hint: project.note,
    words: project.tech.join(" "),
    href: `#${slug(project.title)}`,
  })),
  ...DATA.writing.map((post) => ({ group: "Writing", label: post.title, href: post.href })),
  { group: "Get in touch", label: "Email me", href: `mailto:${EMAIL}` },
  { group: "Get in touch", label: "Copy my email address", hint: EMAIL, does: "copy" },
  { group: "Get in touch", label: "GitHub", hint: `@${GITHUB_USER}`, href: profiles.github },
  { group: "Get in touch", label: "LinkedIn", href: profiles.linkedin },
  { group: "Get in touch", label: "X", words: "twitter", href: profiles.x },
  {
    group: "This site",
    label: "Switch theme",
    hint: "Light or dark",
    words: "mode appearance",
    does: "theme",
  },
  { group: "This site", label: "View the source", words: "code github", href: SOURCE },
];

/** "2026-08" to "Aug 2026". */
function month(value: string): string {
  const [year, m] = value.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

const period = (role: Role) => `${month(role.start)} – ${role.end ? month(role.end) : "Present"}`;

function Mark({ src, inline }: { src: string; inline?: boolean }) {
  return (
    <Image
      src={src}
      alt=""
      width={16}
      height={16}
      unoptimized={src.endsWith(".svg")}
      className={inline ? "mark mark-inline" : "mark"}
    />
  );
}

/** A name in running text, with its logo in front. */
function Mention({
  logo,
  href,
  children,
}: {
  logo: string;
  href?: string;
  children: React.ReactNode;
}) {
  const mark = <Mark src={logo} inline />;
  return href ? (
    <a href={href} className="mention">
      {mark}
      <span>{children}</span>
    </a>
  ) : (
    <span className="whitespace-nowrap">
      {mark}
      {children}
    </span>
  );
}

/** A band of the page: its name in the left rail, its rows beside it. */
function Band({
  id,
  title,
  more,
  children,
}: {
  id: string;
  title: string;
  /** `name` is for a label that says too little out of context. */
  more?: { label: React.ReactNode; name?: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="band">
      <div className="rail">
        <h2 id={`${id}-title`} className="label">
          {title}
        </h2>
        {more && (
          <a href={more.href} className="rail-link" aria-label={more.name}>
            {more.label}
            <ArrowIcon />
          </a>
        )}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** A row that is one outside link. */
function LinkRow({
  href,
  label,
  note,
  logo,
}: {
  href: string;
  label: string;
  note: React.ReactNode;
  logo?: string;
}) {
  return (
    <li className="row">
      <span className="row-main">
        {logo && <Mark src={logo} />}
        <a href={href} className="row-link">
          {label}
          <ArrowIcon />
        </a>
      </span>
      <span className="row-note">{note}</span>
    </li>
  );
}

export default function Home() {
  const [tutedude, draviya] = DATA.experience;
  const updated = process.env.LAST_UPDATED
    ? new Date(`${process.env.LAST_UPDATED}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  return (
    <div id="top" className="relative isolate overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <BitField />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Header name={DATA.name} commands={commands} email={EMAIL} />

      <main id="main" className="frame">
        <section id="intro" aria-labelledby="intro-title" className="band band-first">
          <div className="rail intro-id">
            <Image src={AVATAR} alt="" width={72} height={72} priority className="avatar" />
            <div>
              <h1 id="intro-title" className="intro-name">
                {DATA.name}
              </h1>
              <p className="text-sm text-muted">{DATA.title}</p>
            </div>
          </div>

          <div className="min-w-0">
            <p className="statement">I build backends, and the web apps that run on them.</p>
            <p className="mt-5 text-pretty">
              I’m a founding engineer at{" "}
              <Mention logo={draviya.logo} href={draviya.href}>
                Draviya
              </Mention>{" "}
              and a software engineering intern at{" "}
              <Mention logo={tutedude.logo} href={tutedude.href}>
                Tutedude
              </Mention>
              , in my final year at <Mention logo={DATA.education.logo}>IIIT Ranchi</Mention>.
              Lately I’m deep in DevOps and agentic AI, and I{" "}
              <a href="#writing" className="link">
                write about how backends work
              </a>
              .
            </p>
            <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2">
              <a href={`mailto:${EMAIL}`} className="button button-solid">
                Email me
              </a>
              <a href={profiles.github} className="button" rel="me">
                GitHub
                <ArrowIcon />
              </a>
              <a href={profiles.linkedin} className="button" rel="me">
                LinkedIn
                <ArrowIcon />
              </a>
              <a href={profiles.x} className="button" rel="me">
                X
                <ArrowIcon />
              </a>
            </p>
          </div>
        </section>

        <Band
          id="work"
          title="Work"
          more={{
            label: (
              <>
                All <span className="sr-only">projects </span>on GitHub
              </>
            ),
            href: `${profiles.github}?tab=repositories`,
          }}
        >
          <Work projects={DATA.projects} />
        </Band>

        <Band id="experience" title="Experience">
          <ul>
            {DATA.experience.map((role) => (
              <li key={role.company} className="row row-dated">
                <span className="row-main">
                  <Mark src={role.logo} />
                  <a href={role.href} className="row-link">
                    {role.company}
                    <ArrowIcon />
                  </a>
                </span>
                <span className="row-note">
                  {!role.end && <Dot label="Current" />}
                  {role.role}
                </span>
                <span className="row-when">{period(role)}</span>
              </li>
            ))}
          </ul>
        </Band>

        <Band id="education" title="Education">
          <ul>
            <li className="row row-dated">
              <span className="row-main">
                <Mark src={DATA.education.logo} />
                {DATA.education.school}
              </span>
              <span className="row-note">{DATA.education.degree}</span>
              <span className="row-when">{DATA.education.date}</span>
            </li>
          </ul>
        </Band>

        <Band
          id="writing"
          title="Writing"
          more={{
            label: (
              <>
                All <span className="sr-only">writing </span>on Medium
              </>
            ),
            href: profiles.medium,
          }}
        >
          <ul>
            {DATA.writing.map((post) => (
              <li key={post.href} className="row row-tall">
                <span className="min-w-0">
                  <a href={post.href} className="row-link">
                    {post.title}
                    <ArrowIcon />
                  </a>
                  <span className="row-sub">{post.summary}</span>
                </span>
                <span className="row-when">{post.date}</span>
              </li>
            ))}
          </ul>
        </Band>

        <Band
          id="stack"
          title="Stack"
          more={{
            label: "How the filter works",
            name: "How the filter works: read the article on Medium",
            href: BLOOM_ARTICLE,
          }}
        >
          <ToolFilter groups={DATA.skills} />
        </Band>

        <Band
          id="activity"
          title="Activity"
          more={{
            label: `@${GITHUB_USER}`,
            name: `${GITHUB_USER} on GitHub`,
            href: profiles.github,
          }}
        >
          <GitHubCalendar />
        </Band>

        <Band id="contact" title="Contact">
          <ul>
            <li className="row">
              <span className="row-main">
                <a href={`mailto:${EMAIL}`} className="row-link">
                  Email
                </a>
              </span>
              <span className="row-note flex items-center justify-end gap-1">
                {EMAIL}
                <CopyEmail email={EMAIL} />
              </span>
            </li>
            <LinkRow href={profiles.github} label="GitHub" note={`@${GITHUB_USER}`} />
            <LinkRow href={profiles.linkedin} label="LinkedIn" note="adityasingh40675" />
            <LinkRow href={profiles.x} label="X" note="@iaadi8" />
            <li className="row">
              <span className="row-main">Problem solving</span>
              <span className="row-note">
                <a href={profiles.leetcode} className="link">
                  LeetCode
                </a>
                ,{" "}
                <a href={profiles.codeforces} className="link">
                  Codeforces
                </a>{" "}
                and{" "}
                <a href={profiles.codechef} className="link">
                  CodeChef
                </a>
              </span>
            </li>
          </ul>
        </Band>
      </main>

      <footer className="frame colophon">
        <div className="band">
          <p className="rail">© {new Date().getFullYear()} {DATA.name}</p>
          <div className="min-w-0">
            <p className="text-pretty">
              The field at the top of this page is Rule 90, a cellular automaton: every cell is
              the XOR of its two neighbours in the row above. Run a cursor or a finger across it
              to set more bits.
            </p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
              {updated && <span>Last updated {updated}</span>}
              <a href={SOURCE} className="foot-link">
                Source
                <ArrowIcon />
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

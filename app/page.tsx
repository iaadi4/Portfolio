import Image from "next/image";
import Arrival from "@/components/Arrival";
import type { Command } from "@/components/CommandMenu";
import CopyEmail from "@/components/CopyEmail";
import GitHubCalendar from "@/components/GitHubCalendar";
import Header from "@/components/Header";
import Spans, { type Span } from "@/components/Spans";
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

// Rebuilt once a day for the activity chart, whether or not its requests got
// through this time: a failed attempt must not leave the page frozen.
export const revalidate = 86400;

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

/** "2026-08" as months since year 0, the unit the time axis counts in. */
function months(value: string): number {
  const [year, m] = value.split("-").map(Number);
  return year * 12 + m - 1;
}

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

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
  const mark = (
    <Image
      src={logo}
      alt=""
      width={16}
      height={16}
      unoptimized={logo.endsWith(".svg")}
      className="mark mark-inline"
    />
  );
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

/** A part of the page: its heading, a link to more of the same, and what it holds. */
function Part({
  id,
  title,
  note,
  more,
  flush,
  children,
}: {
  id: string;
  title: string;
  note?: string;
  /** `name` is for a label that says too little out of context. */
  more?: { label: React.ReactNode; name?: string; href: string };
  /** What it holds starts right under the rule, with no gap. */
  flush?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="frame part">
      <header className="part-head">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          {note && <p className="part-note">{note}</p>}
        </div>
        {more && (
          <a href={more.href} className="more" aria-label={more.name}>
            <span>{more.label}</span>
            <ArrowIcon />
          </a>
        )}
      </header>
      <div className={flush ? undefined : "part-body"}>{children}</div>
    </section>
  );
}

export default function Home() {
  const [tutedude, draviya] = DATA.experience;
  const { education } = DATA;
  const updated = process.env.LAST_UPDATED
    ? new Date(`${process.env.LAST_UPDATED}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  const today = new Date();
  const now = today.getUTCFullYear() * 12 + today.getUTCMonth() + today.getUTCDate() / 31;

  const spans: Span[] = [
    ...DATA.experience.map((role) => ({
      name: role.company,
      note: role.role,
      when: period(role),
      logo: role.logo,
      href: role.href,
      start: months(role.start),
      // A role lasts to the end of its final month.
      end: role.end ? months(role.end) + 1 : undefined,
    })),
    {
      id: "education",
      name: education.school,
      note: education.degree,
      when: education.date,
      logo: education.logo,
      // Only the years are known, so the line runs from the middle of one to the middle of the other.
      start: education.from * 12 + 6,
      due: education.to * 12 + 6,
    },
  ];

  return (
    <div id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Header name={DATA.name} avatar={AVATAR} commands={commands} email={EMAIL} />

      <main id="main">
        <section id="intro" className="frame hero">
          <p className="statement">
            I build backends,
            <br />
            and the web apps
            <br />
            that run on them.
          </p>

          <div className="hero-side">
            <p className="lede">
              I’m a founding engineer at{" "}
              <Mention logo={draviya.logo} href={draviya.href}>
                Draviya
              </Mention>{" "}
              and a software engineering intern at{" "}
              <Mention logo={tutedude.logo} href={tutedude.href}>
                Tutedude
              </Mention>
              , in my final year at <Mention logo={education.logo}>IIIT Ranchi</Mention>. Lately
              I’m deep in DevOps and agentic AI, and I{" "}
              <a href="#writing" className="link">
                write about how backends work
              </a>
              .
            </p>
            <p className="mt-6 flex flex-wrap items-center gap-2">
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

        <Arrival article={DATA.writing[0].href} />

        <Part
          id="work"
          title="Work"
          flush
          note={`${COUNT[DATA.projects.length] ?? DATA.projects.length} projects, each drawn as the path its data takes.`}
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
        </Part>

        <Part id="experience" title="Experience" flush>
          <Spans spans={spans} now={now} />
        </Part>

        <Part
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
          <ul className="posts">
            {DATA.writing.map((post) => (
              <li key={post.href} className="post">
                <h3 className="post-title">
                  <a href={post.href}>
                    {post.title}
                    <ArrowIcon />
                  </a>
                </h3>
                <p className="post-about">{post.summary}</p>
                <p className="post-when">{post.date}</p>
              </li>
            ))}
          </ul>
        </Part>

        <Part
          id="stack"
          title="Stack"
          more={{
            label: "How the filter works",
            name: "How the filter works: read the article on Medium",
            href: BLOOM_ARTICLE,
          }}
        >
          <ToolFilter groups={DATA.skills} />
        </Part>

        <Part
          id="activity"
          title="Activity"
          more={{
            label: `@${GITHUB_USER}`,
            name: `${GITHUB_USER} on GitHub`,
            href: profiles.github,
          }}
        >
          <GitHubCalendar />
        </Part>

        <Part id="contact" title="Contact">
          <p className="reach">
            <a href={`mailto:${EMAIL}`} className="reach-mail">
              {EMAIL}
            </a>
            <CopyEmail email={EMAIL} />
          </p>
          <ul className="reach-links">
            {[
              ["GitHub", profiles.github],
              ["LinkedIn", profiles.linkedin],
              ["X", profiles.x],
              ["LeetCode", profiles.leetcode],
              ["Codeforces", profiles.codeforces],
              ["CodeChef", profiles.codechef],
            ].map(([label, href]) => (
              <li key={label}>
                <a href={href} className="more">
                  {label}
                  <ArrowIcon />
                </a>
              </li>
            ))}
          </ul>
        </Part>
      </main>

      <footer className="frame">
        <div className="colophon">
        <p>
          © {today.getUTCFullYear()} {DATA.name}
        </p>
        <p className="text-pretty">
          The chart at the top is your browser’s own record of loading this page. It is read on
          your device and stays there.
        </p>
        <p className="colophon-end">
          {updated && <span>Last updated {updated}</span>}
          <a href={SOURCE} className="more">
            Source
            <ArrowIcon />
          </a>
        </p>
        </div>
      </footer>
    </div>
  );
}

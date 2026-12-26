import Image from "next/image";
import Link from "next/link";
import CopyEmail from "@/components/CopyEmail";
import DitherField from "@/components/DitherField";
import Dot from "@/components/Dot";
import GitHubCalendar from "@/components/GitHubCalendar";
import ThemeToggle from "@/components/ThemeToggle";
import ToolFilter from "@/components/ToolFilter";
import Work from "@/components/Work";
import { ArrowIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons";
import {
  AVATAR,
  BLOOM_ARTICLE,
  DATA,
  EMAIL,
  GITHUB_USER,
  SITE_URL,
  SOURCE,
  TOOLS,
  type Role,
} from "@/lib/data";

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#writing", label: "Writing" },
  { href: "#stack", label: "Stack" },
];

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

function Section({
  id,
  title,
  more,
  children,
}: {
  id: string;
  title: string;
  more?: { label: string; name: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="section">
      <div className="section-head">
        <h2 id={`${id}-title`} className="label">
          {title}
        </h2>
        {more && (
          <a href={more.href} className="more" aria-label={more.name}>
            {more.label}
          </a>
        )}
      </div>
      {children}
    </section>
  );
}

export default function Home() {
  const [draviya, tutedude] = [DATA.experience[1], DATA.experience[0]];
  const [seoBoost, , focusOS, ora] = DATA.projects;
  const updated = process.env.LAST_UPDATED
    ? new Date(`${process.env.LAST_UPDATED}T00:00:00Z`).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  return (
    <div className="relative isolate overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <DitherField />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="frame masthead">
        <Link href="/" className="font-medium tracking-tight">
          {DATA.name}
        </Link>
        <div className="-mr-2 flex items-center">
          <nav aria-label="Sections" className="mr-1.5 max-sm:hidden">
            <ul className="flex">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="nav-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <a href={profiles.github} className="icon-button" aria-label="GitHub" rel="me">
            <GitHubIcon size={17} />
          </a>
          <a href={profiles.linkedin} className="icon-button" aria-label="LinkedIn" rel="me">
            <LinkedInIcon size={16} />
          </a>
          <a href={profiles.x} className="icon-button" aria-label="X" rel="me">
            <XIcon size={15} />
          </a>
          <span className="js-only mx-1.5 h-4 w-px bg-line" aria-hidden="true" />
          <ThemeToggle />
        </div>
      </header>

      <main id="main" className="frame">
        <section aria-label="About" className="pt-9">
          <div className="flex items-center gap-3.5">
            <Image
              src={AVATAR}
              alt=""
              width={56}
              height={56}
              priority
              className="avatar"
            />
            <div>
              <h1 className="text-xl leading-snug font-medium tracking-[-0.02em]">{DATA.name}</h1>
              <p className="text-sm text-muted">{DATA.title}</p>
            </div>
          </div>

          <div className="mt-6 space-y-3.5">
            <p>
              I build backends and the web apps that run on them. I’m a founding engineer at{" "}
              <Mention logo={draviya.logo} href={draviya.href}>
                Draviya
              </Mention>{" "}
              and a software engineering intern at{" "}
              <Mention logo={tutedude.logo} href={tutedude.href}>
                Tutedude
              </Mention>
              , in my final year at <Mention logo={DATA.education.logo}>IIIT Ranchi</Mention>.
            </p>
            <p>
              Lately I’m deep in DevOps and agentic AI. On the side I build things like{" "}
              <Mention logo={seoBoost.icon} href={seoBoost.href}>
                SEO Boost
              </Mention>
              ,{" "}
              <Mention logo={focusOS.icon} href={focusOS.href}>
                FocusOS
              </Mention>{" "}
              and{" "}
              <Mention logo={ora.icon} href={ora.href}>
                Ora
              </Mention>
              , and I{" "}
              <a href="#writing" className="link">
                write about how backends work
              </a>
              .
            </p>
            <p>
              You can reach me by{" "}
              <a href={`mailto:${EMAIL}`} className="link">
                email
              </a>
              , or find me on{" "}
              <a href={profiles.github} className="link">
                GitHub
              </a>
              ,{" "}
              <a href={profiles.linkedin} className="link">
                LinkedIn
              </a>{" "}
              and{" "}
              <a href={profiles.x} className="link">
                X
              </a>
              . I also solve problems on{" "}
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
              .
            </p>
          </div>
        </section>

        <Work projects={DATA.projects} allHref={`${profiles.github}?tab=repositories`} />

        <Section id="experience" title="Experience">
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
        </Section>

        <Section id="education" title="Education">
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
        </Section>

        <Section
          id="writing"
          title="Latest writing"
          more={{ label: "All", name: "All writing on Medium", href: profiles.medium }}
        >
          <ul>
            {DATA.writing.map((post) => (
              <li key={post.href} className="row">
                <span>
                  <a href={post.href} className="row-link">
                    {post.title}
                    <ArrowIcon />
                  </a>
                </span>
                <span className="row-when">{post.date}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="stack"
          title="Stack"
          more={{
            label: "How the filter works",
            name: "How the filter works: read the article on Medium",
            href: BLOOM_ARTICLE,
          }}
        >
          <dl>
            {DATA.skills.map((skill) => (
              <div key={skill.group} className="row">
                <dt>{skill.group}</dt>
                <dd className="row-note">{skill.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
          <ToolFilter tools={TOOLS} />
        </Section>

        <Section
          id="activity"
          title="Activity"
          more={{
            label: `@${GITHUB_USER}`,
            name: `${GITHUB_USER} on GitHub`,
            href: profiles.github,
          }}
        >
          <GitHubCalendar />
        </Section>
      </main>

      <footer className="frame mt-24 pb-14 text-sm text-muted">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p>
            © {new Date().getFullYear()} {DATA.name}
          </p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <li className="flex items-center gap-0.5">
              <a href={`mailto:${EMAIL}`} className="foot-link">
                Email
              </a>
              <CopyEmail email={EMAIL} />
            </li>
            <li>
              <a href={profiles.linkedin} className="foot-link">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profiles.github} className="foot-link">
                GitHub
              </a>
            </li>
            <li>
              <a href={SOURCE} className="foot-link">
                Source
              </a>
            </li>
          </ul>
        </div>
        {updated && <p className="mt-2 text-[0.8125rem]">Last updated {updated}</p>}
      </footer>
    </div>
  );
}

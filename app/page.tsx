import Image from "next/image";
import CopyEmail from "@/components/CopyEmail";
import GitHubCalendar from "@/components/GitHubCalendar";
import ToolFilter from "@/components/ToolFilter";
import { AVATAR, BLOOM_ARTICLE, DATA, EMAIL, SITE_URL, TOOLS, type Role } from "@/lib/data";

const NAV = [
  { href: "#projects", label: "Projects" },
  { href: "#writing", label: "Writing" },
  { href: "#contact", label: "Contact" },
];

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
    <section id={id} aria-labelledby={`${id}-title`} className="mt-20 scroll-mt-8 sm:mt-28">
      <h2 id={`${id}-title`} className="mb-8 text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Roles({ items }: { items: Role[] }) {
  return (
    <ul className="space-y-7">
      {items.map((item) => (
        <li key={item.company} className="flex gap-4">
          <span className="relative mt-0.5 size-11 shrink-0 overflow-hidden rounded-lg border border-edge bg-white">
            <Image src={item.logo} alt="" fill sizes="44px" className="object-contain p-1.5" />
          </span>
          <div className="flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-8">
            <div>
              <h3 className="font-medium">
                {item.href ? (
                  <a className="link" href={item.href}>
                    {item.company}
                  </a>
                ) : (
                  item.company
                )}
              </h3>
              <p className="text-muted">{item.role}</p>
              {item.summary && <p className="mt-2 max-w-[60ch]">{item.summary}</p>}
            </div>
            <p className="shrink-0 text-sm text-muted tabular-nums sm:text-base">{item.date}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[60rem] px-5 sm:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="flex items-center justify-between gap-4 pt-6 sm:pt-10">
        <div className="flex items-center gap-3">
          <Image
            src={AVATAR}
            alt=""
            width={40}
            height={40}
            priority
            className="size-10 rounded-full"
          />
          <span className="font-medium max-sm:sr-only">{DATA.name}</span>
        </div>
        <nav aria-label="Sections">
          <ul className="-mr-2 flex sm:gap-3">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="block px-2 py-2.5 text-muted hover:text-ink">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main">
        <div className="pt-14 sm:pt-20">
          <h1 className="text-[clamp(2.25rem,5.9vw,3.375rem)] leading-[1.08] font-medium tracking-[-0.035em] text-balance">
            {DATA.headline}
          </h1>
          <p className="mt-6 max-w-[56ch] text-pretty text-lg text-muted sm:mt-8">{DATA.bio}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <a className="link" href={`mailto:${EMAIL}`}>
                Email
              </a>
            </li>
            {DATA.profiles.slice(0, 3).map((p) => (
              <li key={p.label}>
                <a className="link" href={p.href} rel="me">
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ToolFilter tools={TOOLS} articleHref={BLOOM_ARTICLE} />

        <Section id="experience" title="Experience">
          <Roles items={DATA.experience} />
        </Section>

        <Section id="projects" title="Projects">
          <ul className="grid gap-x-10 gap-y-14 sm:grid-cols-2">
            {DATA.projects.map((project) => (
              <li key={project.title}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-edge bg-white">
                  <Image
                    src={project.image}
                    alt={`${project.title} home page`}
                    fill
                    sizes="(min-width: 640px) 440px, 100vw"
                    className="object-cover object-top"
                  />
                </div>
                <h3 className="mt-5 flex items-baseline justify-between text-lg font-medium">
                  {project.title}
                  <span className="text-base font-normal text-muted tabular-nums">
                    {project.year}
                  </span>
                </h3>
                <p className="mt-2">{project.description}</p>
                <p className="mt-2 text-sm text-muted">{project.tech.join(", ")}</p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                  {project.links.map((l) => (
                    <li key={l.href}>
                      <a className="link" href={l.href} aria-label={`${l.label}: ${project.title}`}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <h3 className="mt-20 mb-6 text-lg font-medium">Smaller builds</h3>
          <ul className="space-y-6">
            {DATA.moreProjects.map((project) => (
              <li key={project.title} className="grid gap-x-10 gap-y-1 sm:grid-cols-[13rem_1fr]">
                <h4 className="font-medium">
                  <a className="link" href={project.href}>
                    {project.title}
                  </a>
                </h4>
                <p className="max-w-[62ch] text-muted">{project.description}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="writing" title="Writing">
          <ul className="space-y-6">
            {DATA.writing.map((post) => (
              <li
                key={post.href}
                className="sm:flex sm:items-baseline sm:justify-between sm:gap-8"
              >
                <h3 className="text-lg font-medium text-balance">
                  <a className="link" href={post.href}>
                    {post.title}
                  </a>
                </h3>
                <p className="shrink-0 text-sm text-muted sm:text-base">{post.date}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="tools" title="Tools">
          <dl className="space-y-4">
            {DATA.skills.map((s) => (
              <div key={s.group} className="grid gap-x-10 sm:grid-cols-[13rem_1fr]">
                <dt className="text-muted">{s.group}</dt>
                <dd>{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="education" title="Education">
          <Roles items={DATA.education} />
        </Section>

        <Section id="activity" title="Activity">
          <GitHubCalendar />
        </Section>

        <Section id="contact" title="Contact">
          <p className="max-w-[50ch] text-muted">
            Have a role, a project or a hard backend problem? Write to me.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              className="link text-[clamp(1.25rem,5.4vw,2.25rem)] font-medium tracking-tight"
              href={`mailto:${EMAIL}`}
            >
              {EMAIL}
            </a>
            <CopyEmail email={EMAIL} />
          </div>
        </Section>
      </main>

      <footer className="mt-16 pb-16">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {DATA.profiles.map((p) => (
            <li key={p.label}>
              <a className="link" href={p.href} rel="me">
                {p.label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}

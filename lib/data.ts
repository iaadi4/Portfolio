import type { StaticImageData } from "next/image";
import focusos from "@/public/projects/focusos.png";
import inklink from "@/public/projects/inklink.png";
import ora from "@/public/projects/ora.png";
import seoboost from "@/public/projects/seoboost.png";

export const SITE_URL = "https://www.adityacodes.site";
export const EMAIL = "adityasingh40675@gmail.com";
export const GITHUB_USER = "iaadi4";
export const AVATAR = "https://avatars.githubusercontent.com/u/68419380?v=4";

export type Role = {
  company: string;
  role: string;
  /** Year and month, as in "2026-08". Leave `end` out for a current role. */
  start: string;
  end?: string;
  logo: string;
  href: string;
  /** One line on what you shipped there. Shown under the role when present. */
  summary?: string;
};

export type Education = {
  school: string;
  degree: string;
  date: string;
  logo: string;
};

export type Project = {
  title: string;
  year: string;
  description: string;
  tech: string[];
  image: StaticImageData;
  /** Background behind the screenshot, picked to suit it. */
  stage: string;
  /** The pipeline in order. Projects with steps get the wide layout. */
  steps?: string[];
  links: { label: string; href: string }[];
};

export const DATA = {
  name: "Aditya Singh",
  title: "Aditya Singh, full stack developer",
  headline: "I’m Aditya. I build backends, and the web apps that run on them.",
  bio: "I’m a founding engineer at Draviya and a software engineering intern at Tutedude, in my final year at IIIT Ranchi. Lately I’m deep in DevOps and agentic AI.",

  experience: [
    {
      company: "Tutedude",
      role: "Software Engineer Intern",
      start: "2026-08",
      logo: "/tutedude.png",
      href: "https://tutedude.com",
    },
    {
      company: "Draviya",
      role: "Founding Engineer, full stack",
      start: "2025-12",
      logo: "/draviya.png",
      href: "https://draviya.com",
    },
    {
      company: "House of Geeks, IIIT Ranchi",
      role: "Software Dev Wing Lead and Coordinator",
      start: "2025-03",
      end: "2026-09",
      logo: "/hog.png",
      href: "https://houseofgeeks.netlify.app/",
    },
    {
      company: "Hello Hospital",
      role: "Software Engineer Intern",
      start: "2026-06",
      end: "2026-07",
      logo: "/hellohospital.svg",
      href: "https://hellohospital.in",
    },
  ] as Role[],

  education: {
    school: "IIIT Ranchi",
    degree: "B.Tech in Electronics and Communication",
    date: "2023 – 2027",
    logo: "/iiit-ranchi.png",
  },

  projects: [
    {
      title: "SEO Boost",
      year: "2026",
      description:
        "Paste a URL and get an A–F health score with a list of fixes. A breadth-first crawler starts from the sitemap, follows same-origin links and runs up to 57 checks on each scan.",
      tech: ["Next.js", "TypeScript", "Prisma"],
      image: seoboost,
      stage: "#cfdfd4",
      steps: ["Read the sitemap", "Crawl the pages", "Run the checks", "Grade A–F"],
      links: [
        { label: "Visit site", href: "https://boost-seo.vercel.app" },
        { label: "Source code", href: "https://github.com/iaadi4/SeoBoost" },
      ],
    },
    {
      title: "InkLink",
      year: "2025",
      description:
        "A shared whiteboard. Strokes and cursors go straight to everyone in the room over WebSockets, while messages are saved through a queue so the database never holds up the canvas.",
      tech: ["Next.js", "Express", "WebSockets", "BullMQ"],
      image: inklink,
      stage: "#d9d6fd",
      links: [{ label: "Source code", href: "https://github.com/iaadi4/InkLink" }],
    },
    {
      title: "FocusOS",
      year: "2026",
      description:
        "A Firefox extension that tracks where your time goes, blocks the sites that take too much of it, and runs a Pomodoro timer. Your browsing data never leaves the browser.",
      tech: ["TypeScript", "React", "WebExtensions"],
      image: focusos,
      stage: "#d9c391",
      links: [
        { label: "Get the add-on", href: "https://addons.mozilla.org/en-US/firefox/addon/focusos/" },
        { label: "Visit site", href: "https://focusoss.vercel.app" },
        { label: "Source code", href: "https://github.com/iaadi4/FocusOS" },
      ],
    },
    {
      title: "Ora",
      year: "2025",
      description:
        "A journal you speak to. Whisper transcribes each recording, then a second model scores the text across seven emotions. Entries export to PDF.",
      tech: ["Next.js", "FastAPI", "Whisper", "S3"],
      image: ora,
      stage: "#2a1a5e",
      steps: ["Record", "Transcribe", "Score emotions", "Export"],
      links: [
        { label: "Visit site", href: "https://ora-iaadi8.vercel.app" },
        { label: "Source code", href: "https://github.com/iaadi4/Ora" },
      ],
    },
  ] as Project[],

  moreProjects: [
    {
      title: "Deep Research Agent",
      description:
        "Clarifies your question, plans the work, fans it out to parallel researcher agents and writes the report. LangGraph, Python.",
      href: "https://github.com/iaadi4/Deep-Research-Agent",
    },
    {
      title: "Video Transcoder",
      description:
        "Uploads go directly to object storage with a pre-signed URL, then a queue worker runs them through FFmpeg. Node.js, BullMQ.",
      href: "https://github.com/iaadi4/video-transcoder",
    },
    {
      title: "Promlite",
      description:
        "A small Prometheus client for Node.js, published on npm. Counters, gauges and histograms, all with labels.",
      href: "https://github.com/iaadi4/Promlite",
    },
  ],

  writing: [
    {
      title: "HTTP Headers: The Invisible Labels on Every Web Request",
      date: "Apr 2026",
      summary: "What your browser and a server tell each other on every request, and why it matters.",
      href: "https://medium.com/@adityasingh40675/http-headers-the-invisible-labels-on-every-web-request-7d6661a87b0d",
    },
    {
      title: "Stop Querying Your Database for Usernames: The Bouncer Pattern",
      date: "Jan 2026",
      summary: "How a Bloom filter in Redis can answer most username checks before they reach the database.",
      href: "https://medium.com/@adityasingh40675/stop-querying-your-database-for-usernames-the-bouncer-pattern-b06afcd1fe82",
    },
  ],

  skills: [
    { group: "Languages", items: ["TypeScript", "JavaScript", "Rust", "C++", "Python", "SQL", "HTML", "CSS"] },
    { group: "Web", items: ["React", "Next.js", "Tailwind CSS", "Node.js", "Express", "Hono", "FastAPI", "WebSockets"] },
    { group: "Data", items: ["PostgreSQL", "MongoDB", "Redis", "Prisma", "BullMQ"] },
    { group: "Infrastructure", items: ["AWS", "Docker", "Kubernetes", "Prometheus", "Grafana"] },
    { group: "AI", items: ["LangChain", "LangGraph", "LangSmith"] },
  ],

  profiles: [
    { label: "GitHub", href: "https://github.com/iaadi4" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/adityasingh40675/" },
    { label: "X", href: "https://x.com/iaadi8" },
    { label: "LeetCode", href: "https://leetcode.com/u/iaadi4/" },
    { label: "Codeforces", href: "https://codeforces.com/profile/chineseremaindertheoram" },
    { label: "CodeChef", href: "https://www.codechef.com/users/iaadi7" },
  ],
};

export const TOOLS = DATA.skills.flatMap((s) => s.items);
export const BLOOM_ARTICLE = DATA.writing[1].href;

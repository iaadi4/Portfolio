export const SITE_URL = "https://www.adityacodes.site";
export const EMAIL = "adityasingh40675@gmail.com";
export const GITHUB_USER = "iaadi4";
export const AVATAR = "https://avatars.githubusercontent.com/u/68419380?v=4";
export const SOURCE = "https://github.com/iaadi4/Portfolio";

/**
 * How a project works, as a line with stops on it. Each row is a list of
 * stops, a column and a name; the first row is the main line. A lower row
 * leaves the main line at one column and may come back to it at another.
 */
export type Flow = {
  cols: number;
  rows: [col: number, name: string][][];
  links?: { row: number; from: number; to?: number }[];
};

export type Project = {
  title: string;
  /** One short line, shown beside the name in the menu. */
  note: string;
  /** What it does, in two or three sentences. */
  description: string;
  tech: string[];
  /** Where the name links: the live site if there is one, otherwise the code. */
  href: string;
  /** Set when `href` is a product people can use today. Shows the green dot. */
  live?: boolean;
  /** A second, smaller link beside the first. */
  extra?: { label: string; href: string };
  icon: string;
  flow: Flow;
};

export type Role = {
  company: string;
  role: string;
  /** Year and month, as in "2026-08". Leave `end` out for a current role. */
  start: string;
  end?: string;
  logo: string;
  href: string;
};

export const DATA = {
  name: "Aditya Singh",
  title: "Full stack developer",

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
      company: "House of Geeks",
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
    degree: "B.Tech, Electronics and Communication",
    date: "2023 – 2027",
    from: 2023,
    to: 2027,
    logo: "/iiit-ranchi.png",
  },

  projects: [
    {
      title: "SEO Boost",
      note: "Technical SEO audits with a fix list",
      description:
        "Paste a URL and get an A–F health score with a list of fixes. A crawler starts from the sitemap and runs up to 57 checks on each scan.",
      tech: ["Next.js", "TypeScript", "Prisma"],
      href: "https://boost-seo.vercel.app",
      live: true,
      extra: { label: "Code", href: "https://github.com/iaadi4/SeoBoost" },
      icon: "/icons/seoboost.png",
      flow: {
        cols: 5,
        rows: [[[1, "Your URL"], [2, "Sitemap"], [3, "Crawler"], [4, "57 checks"], [5, "Score and fix list"]]],
      },
    },
    {
      title: "InkLink",
      note: "Shared whiteboard over WebSockets",
      description:
        "Strokes and cursors go straight to everyone in the room, while messages are saved through a queue so the database never holds up the canvas.",
      tech: ["Next.js", "Express", "WebSockets", "BullMQ"],
      href: "https://github.com/iaadi4/InkLink",
      icon: "/icons/inklink.svg",
      flow: {
        cols: 5,
        rows: [
          [[1, "Your canvas"], [2, "WebSocket server"], [5, "Everyone in the room"]],
          [[3, "Queue"], [4, "Worker"], [5, "Postgres"]],
        ],
        links: [{ row: 1, from: 2 }],
      },
    },
    {
      title: "FocusOS",
      note: "Site blocker and time tracker for Firefox",
      description:
        "Tracks where your time goes, blocks the sites that take too much of it, and runs a Pomodoro timer. Your browsing data never leaves the browser.",
      tech: ["TypeScript", "React", "WebExtensions"],
      href: "https://focusoss.vercel.app",
      live: true,
      extra: { label: "Code", href: "https://github.com/iaadi4/FocusOS" },
      icon: "/icons/focusos.png",
      flow: {
        cols: 4,
        rows: [
          [[1, "A tab"], [2, "Time tracker"], [3, "Your limits"], [4, "Blocked site"]],
          [[3, "Charts and focus score"]],
        ],
        links: [{ row: 1, from: 2 }],
      },
    },
    {
      title: "Ora",
      note: "Voice journal with AI transcription",
      description:
        "A journal you speak to. Whisper transcribes each recording, then a second model scores the text across seven emotions. Entries export to PDF.",
      tech: ["Next.js", "FastAPI", "Whisper", "S3"],
      href: "https://ora-iaadi8.vercel.app",
      live: true,
      extra: { label: "Code", href: "https://github.com/iaadi4/Ora" },
      icon: "/icons/ora.png",
      flow: {
        cols: 5,
        rows: [
          [[1, "Recording"], [2, "Whisper"], [3, "Emotion model"], [4, "Journal entry"], [5, "PDF"]],
          [[2, "Audio in S3"]],
        ],
        links: [{ row: 1, from: 1 }],
      },
    },
    {
      title: "Deep Research Agent",
      note: "Parallel research agents on LangGraph",
      description:
        "Clarifies your question, plans the work, fans it out to researcher agents that run in parallel, and writes up what they find.",
      tech: ["Python", "LangGraph", "LangChain"],
      href: "https://github.com/iaadi4/Deep-Research-Agent",
      icon: "/icons/research.svg",
      flow: {
        cols: 6,
        rows: [
          [[1, "Question"], [2, "Clarifier"], [3, "Planner"], [4, "Researcher"], [5, "Judge"], [6, "Report"]],
          [[4, "Researcher"]],
          [[4, "Researcher"]],
        ],
        links: [
          { row: 1, from: 3, to: 5 },
          { row: 2, from: 3, to: 5 },
        ],
      },
    },
    {
      title: "Anvil",
      note: "CLI that scaffolds React and Next.js apps",
      description:
        "An interactive CLI that sets up a React or Next.js project, then merges in the styling, auth and ORM you pick.",
      tech: ["TypeScript", "Node.js"],
      href: "https://github.com/iaadi4/Anvil",
      icon: "/icons/anvil.svg",
      flow: {
        cols: 6,
        rows: [[[1, "Your answers"], [2, "React or Next.js"], [3, "Styling"], [4, "Auth"], [5, "ORM"], [6, "A project"]]],
      },
    },
    {
      title: "Video Transcoder",
      note: "FFmpeg transcoding behind a job queue",
      description:
        "Uploads go directly to object storage with a pre-signed URL, then a queue worker runs each video through FFmpeg.",
      tech: ["Node.js", "BullMQ", "FFmpeg", "S3"],
      href: "https://github.com/iaadi4/video-transcoder",
      icon: "/icons/transcoder.svg",
      flow: {
        cols: 5,
        rows: [[[1, "Pre-signed URL"], [2, "Object storage"], [3, "Queue"], [4, "FFmpeg worker"], [5, "Transcoded video"]]],
      },
    },
    {
      title: "Promlite",
      note: "Prometheus client for Node.js",
      description:
        "A small Prometheus client, published on npm. Counters, gauges and histograms, all with labels.",
      tech: ["TypeScript", "Node.js"],
      href: "https://github.com/iaadi4/Promlite",
      extra: { label: "npm", href: "https://www.npmjs.com/package/promlite" },
      icon: "/icons/promlite.svg",
      flow: {
        cols: 5,
        rows: [
          [[1, "Your code"], [2, "Counter"], [3, "Registry"], [4, "/metrics"], [5, "Prometheus"]],
          [[2, "Gauge"]],
          [[2, "Histogram"]],
        ],
        links: [
          { row: 1, from: 1, to: 3 },
          { row: 2, from: 1, to: 3 },
        ],
      },
    },
  ] as Project[],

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

  profiles: {
    github: "https://github.com/iaadi4",
    linkedin: "https://www.linkedin.com/in/adityasingh40675/",
    x: "https://x.com/iaadi8",
    leetcode: "https://leetcode.com/u/iaadi4/",
    codeforces: "https://codeforces.com/profile/chineseremaindertheoram",
    codechef: "https://www.codechef.com/users/iaadi7",
    medium: "https://medium.com/@adityasingh40675",
  },
};

export const TOOLS = DATA.skills.flatMap((s) => s.items);
export const BLOOM_ARTICLE = DATA.writing[1].href;

/** "Deep Research Agent" to "deep-research-agent": the name a project answers to in the address bar. */
export const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

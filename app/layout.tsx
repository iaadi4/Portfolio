import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { DATA, SITE_URL } from "@/lib/data";
import "./globals.css";

const plex = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-text" });

const title = `${DATA.name}, full stack developer`;
const description =
  "Aditya Singh builds backends, web apps and AI agents. Founding engineer at Draviya, software engineering intern at Tutedude, final year at IIIT Ranchi.";

// Runs before first paint, so a saved theme never flashes the other one.
const applyTheme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: DATA.name,
    title,
    description,
  },
  twitter: { card: "summary_large_image", creator: "@iaadi8" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0f" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
        {/* Controls that only work with JavaScript aren't shown without it. */}
        <noscript>
          <style>{".js-only{display:none!important}.fold-body{grid-template-rows:1fr!important}.fold-clip{visibility:visible!important}.peek{opacity:1!important;transform:none!important}.masthead-nav{display:block!important}.masthead-name{opacity:1!important;visibility:visible!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="font-sans">{children}</body>
    </html>
  );
}

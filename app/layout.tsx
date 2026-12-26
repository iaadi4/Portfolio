import type { Metadata, Viewport } from "next";
import { Host_Grotesk } from "next/font/google";
import { DATA, SITE_URL } from "@/lib/data";
import "./globals.css";

const host = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-host",
});

const description =
  "Aditya Singh builds backends, web apps and AI agents. Founding engineer at Draviya, software engineering intern at Tutedude, final year at IIIT Ranchi.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DATA.title,
  description,
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: DATA.name,
    title: DATA.title,
    description,
  },
  twitter: { card: "summary_large_image", creator: "@iaadi8" },
};

export const viewport: Viewport = { themeColor: "#fafafa" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={host.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}

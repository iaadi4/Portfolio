import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { DATA, SITE_URL } from "@/lib/data";
import { Lace, SEED, fade, grain } from "@/lib/rule90";

const TAGLINE = "I build backends, and the web apps that run on them.";

export const alt = `${DATA.name}. ${TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Larger cells than on the page, so they survive being shown as a thumbnail.
const PITCH = 8;
const DOT = 5;
const FIELD = 560;

/** The field from the top of the page, as one SVG. */
function field(): string {
  const cols = Math.ceil(size.width / PITCH);
  const rows = Math.ceil(FIELD / PITCH);
  const lace = new Lace(SEED);
  lace.fit(cols, rows);

  let paths = "";
  for (let j = 0; j < rows; j++) {
    const { kept, alpha } = fade(j / rows);
    if (kept === 0) break;
    const row = lace.rows[j];
    const born = lace.generation - j;
    let d = "";
    for (let i = 0; i < cols; i++) {
      if (row[lace.left + i] && grain(i, born) < kept) {
        d += `M${i * PITCH} ${j * PITCH}h${DOT}v${DOT}h-${DOT}z`;
      }
    }
    if (d) paths += `<path d="${d}" fill-opacity="${alpha.toFixed(3)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${FIELD}" fill="#f0500f">${paths}</svg>`;
}

const font = (weight: 400 | 500) =>
  readFile(join(process.cwd(), `assets/fonts/plex-${weight}.woff`)).then((data) => ({
    name: "Plex",
    data,
    weight,
    style: "normal" as const,
  }));

export default async function OpenGraphImage() {
  const art = `data:image/svg+xml;base64,${Buffer.from(field()).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          padding: 64,
          background: "#f6f6f8",
          color: "#17171c",
          fontFamily: "Plex",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: size.width,
            height: FIELD,
            backgroundImage: "linear-gradient(rgba(240, 80, 15, 0.07), rgba(240, 80, 15, 0) 50%)",
          }}
        />
        <img
          src={art}
          alt=""
          width={size.width}
          height={FIELD}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, fontWeight: 500 }}>{DATA.name}</div>
          <div
            style={{
              marginTop: 14,
              maxWidth: 800,
              fontSize: 62,
              fontWeight: 500,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
            }}
          >
            {TAGLINE}
          </div>
        </div>
        <div style={{ fontSize: 26, color: "#5c5c69", paddingBottom: 6 }}>
          {new URL(SITE_URL).host.replace("www.", "")}
        </div>
      </div>
    ),
    { ...size, fonts: await Promise.all([font(400), font(500)]) }
  );
}

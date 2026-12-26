import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { DATA, SITE_URL } from "@/lib/data";

const LINES = ["I build backends,", "and the web apps", "that run on them."];

export const alt = `${DATA.name}. ${LINES.join(" ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f6f6f8";
const INK = "#17171c";
const MUTED = "#5c5c69";
const TRACK = "#b9b9c5";
const ON = "#f0500f";

/**
 * The chart from the top of the page, as this site once loaded: when each
 * request started and ended, in milliseconds. Page, then code, then pictures.
 */
const LOAD: [color: string, start: number, end: number][] = [
  [ON, 3, 325],
  [TRACK, 334, 445],
  [TRACK, 334, 446],
  [INK, 334, 391],
  [INK, 335, 446],
  [INK, 335, 448],
  [INK, 335, 486],
  [INK, 335, 496],
  [INK, 335, 497],
  [INK, 335, 447],
  [INK, 335, 486],
  [INK, 335, 498],
  [TRACK, 460, 534],
  [TRACK, 461, 541],
  [TRACK, 461, 562],
  [TRACK, 461, 536],
  [TRACK, 461, 553],
  [TRACK, 461, 574],
  [TRACK, 461, 563],
  [TRACK, 608, 653],
];

const PAD = 64;
const PITCH = 7;
const WIDTH = size.width - PAD * 2;
const SPAN = 653;

const font = (weight: 400 | 500) =>
  readFile(join(process.cwd(), `assets/fonts/plex-${weight}.woff`)).then((data) => ({
    name: "Plex",
    data,
    weight,
    style: "normal" as const,
  }));

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: PAD,
          background: PAPER,
          color: INK,
          fontFamily: "Plex",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28 }}>
          <div style={{ fontWeight: 500 }}>{DATA.name}</div>
          <div style={{ color: MUTED }}>{new URL(SITE_URL).host.replace("www.", "")}</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 82,
            fontWeight: 500,
            lineHeight: 1.03,
            letterSpacing: "-0.045em",
          }}
        >
          {LINES.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>

        <div style={{ position: "relative", display: "flex", height: LOAD.length * PITCH }}>
          {LOAD.map(([color, start, end], i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: i * PITCH,
                left: (start / SPAN) * WIDTH,
                width: ((end - start) / SPAN) * WIDTH,
                height: 3,
                borderRadius: 2,
                background: color,
              }}
            />
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: await Promise.all([font(400), font(500)]) }
  );
}

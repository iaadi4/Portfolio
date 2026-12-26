import { ImageResponse } from "next/og";
import { buildFilter } from "@/lib/bloom";
import { DATA, SITE_URL, TOOLS } from "@/lib/data";

const TAGLINE = "I build backends, and the web apps that run on them.";

export const alt = `${DATA.name}. ${TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const bits = buildFilter(TOOLS);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 68,
          background: "#faf9f6",
          color: "#2e2c28",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
          <div>{DATA.name}</div>
          <div style={{ color: "#6c675f" }}>{new URL(SITE_URL).host.replace("www.", "")}</div>
        </div>
        <div style={{ fontSize: 60, lineHeight: 1.1, letterSpacing: "-0.03em", maxWidth: 900 }}>
          {TAGLINE}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, width: 1064 }}>
          {bits.map((b, i) => (
            <div
              key={i}
              style={{
                width: 28,
                height: 28,
                borderRadius: 5,
                background: b === -1 ? "#ebe8e1" : "#4f39f6",
              }}
            />
          ))}
        </div>
      </div>
    ),
    size
  );
}

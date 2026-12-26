import { ImageResponse } from "next/og";
import { buildFilter } from "@/lib/bloom";
import { DATA, TOOLS } from "@/lib/data";

export const alt = `${DATA.name}. ${DATA.headline}`;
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
          background: "#fafafa",
          color: "#18181b",
        }}
      >
        <div style={{ fontSize: 66, lineHeight: 1.1, letterSpacing: "-0.03em", maxWidth: 960 }}>
          {DATA.headline}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, width: 1064 }}>
          {bits.map((b, i) => (
            <div
              key={i}
              style={{
                width: 28,
                height: 28,
                borderRadius: 5,
                background: b === -1 ? "#ebebef" : "#4f39f6",
              }}
            />
          ))}
        </div>
      </div>
    ),
    size
  );
}

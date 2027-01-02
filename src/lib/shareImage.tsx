import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK, NAME } from "@/components/logoMarks";

// The picture a link to the site shows in chats and social posts: the page's title on the site's paper, the logo, and the
// blue dither along the foot. Each page's opengraph-image.tsx passes its words.

export const SHARE_SIZE = { width: 1200, height: 630 };
const PAPER = "#fdfcfc";
const INK = "#130f0c";
const MUTED = "#6b6560";
const LINE = "#e9e7e6";
const BLUE = "#266df0";
const CELL = 12;
const ROWS = 9;

/** The same squares every time: thick at the foot, thinning upwards. */
function dots() {
  const out: { x: number; y: number }[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < SHARE_SIZE.width / CELL; c++) {
      const n = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
      if (n - Math.floor(n) < ((r + 1) / ROWS) ** 2 * 0.75) out.push({ x: c * CELL, y: r * CELL });
    }
  return out;
}

export async function shareImage(title: string, kicker: string) {
  const font = await readFile(join(process.cwd(), "assets/og/Commissioner-Medium.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, color: INK, fontFamily: "Commissioner", padding: "64px 72px 132px", position: "relative" }}>
        <svg width="308" height="50" viewBox="0 0 148 24">
          <path d={MARK} fill={BLUE} />
          <path d={NAME} fill={INK} transform="translate(31 19)" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 30, color: MUTED, marginBottom: 20 }}>{kicker}</div>
          <div style={{ fontSize: title.length > 44 ? 68 : 82, lineHeight: 1.08, letterSpacing: "-0.04em", maxWidth: 1000 }}>{title}</div>
        </div>
        <svg width={SHARE_SIZE.width} height={ROWS * CELL} viewBox={`0 0 ${SHARE_SIZE.width} ${ROWS * CELL}`} style={{ position: "absolute", left: 0, bottom: 0, borderTop: `1px solid ${LINE}` }}>
          <path fill={BLUE} d={dots().map((d) => `M${d.x} ${d.y}h${CELL - 3}v${CELL - 3}h-${CELL - 3}z`).join("")} />
        </svg>
      </div>
    ),
    { ...SHARE_SIZE, fonts: [{ name: "Commissioner", data: font, weight: 500 }] },
  );
}

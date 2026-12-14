import { ImageResponse } from "next/og";
import { eq } from "drizzle-orm";
import { copy } from "@/config/copy";
import { BANDS, PILLAR_MAX } from "@/config/scoring";
import { getDb } from "@/lib/db/client";
import { quizResults } from "@/lib/db/schema";
import { env } from "@/lib/env";
import { IdSchema } from "@/lib/validation";

const BG = "#151515";
const SURFACE = "#262626";
const LIME_SOFT = "#D8E0AD";
const MUTED = "#A3A3A3";
const OLIVE = "#8A8D7E";

/**
 * Share card. Contains only score, band and pillar bars: no name, income or any PII.
 * Results never change, so the image is cached forever.
 */
export async function GET(req: Request, ctx: RouteContext<"/api/og/[id]">) {
  const { id } = await ctx.params;
  if (!IdSchema.safeParse(id).success) return new Response("Not found", { status: 404 });

  const [row] = await getDb().select().from(quizResults).where(eq(quizResults.id, id)).limit(1);
  if (!row) return new Response("Not found", { status: 404 });

  const wide = new URL(req.url).searchParams.get("format") === "og";
  const width = wide ? 1200 : 1080;
  const height = wide ? 630 : 1920;
  const s = wide ? 0.5 : 1; // scale factor for the compact link-preview layout

  const band = BANDS.find((b) => b.id === row.band) ?? BANDS[0]!;
  const site = env.siteUrl().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const pillars = [
    { label: "Safety", v: row.safety, max: PILLAR_MAX.safety },
    { label: "Stability", v: row.stability, max: PILLAR_MAX.stability },
    { label: "Freedom", v: row.freedom, max: PILLAR_MAX.freedom },
  ];

  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BG,
          color: "#fff",
          padding: 90 * s,
        }}
      >
        <div style={{ display: "flex", fontSize: 44 * s, color: MUTED }}>My Money Health Score</div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <div style={{ display: "flex", fontSize: 330 * s, fontWeight: 800, color: band.color }}>
              {row.total}
            </div>
            <div style={{ display: "flex", fontSize: 110 * s, color: MUTED, marginLeft: 16 }}>/100</div>
          </div>
          <div style={{ display: "flex", fontSize: 70 * s, fontWeight: 700, color: band.color }}>
            {band.label}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 34 * s }}>
          {pillars.map((p) => (
            <div key={p.label} style={{ display: "flex", flexDirection: "column", gap: 12 * s }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 38 * s }}>
                <div style={{ display: "flex" }}>{p.label}</div>
                <div style={{ display: "flex", color: MUTED }}>
                  {p.v}/{p.max}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  height: 26 * s,
                  borderRadius: 13 * s,
                  background: "#333333",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: `${Math.round((p.v / p.max) * 100)}%`,
                    height: "100%",
                    borderRadius: 13 * s,
                    background: LIME_SOFT,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 * s }}>
          <div style={{ display: "flex", fontSize: 46 * s, fontWeight: 700 }}>
            Check yours → {site}
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              fontSize: 28 * s,
              color: LIME_SOFT,
              background: SURFACE,
              border: `2px solid ${OLIVE}`,
              borderRadius: 999,
              padding: `${10 * s}px ${24 * s}px`,
            }}
          >
            {copy.conceptBadge}
          </div>
        </div>
      </div>
    ),
    { width, height },
  );

  image.headers.set("Cache-Control", "public, max-age=31536000, immutable");
  return image;
}

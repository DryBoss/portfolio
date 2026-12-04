import { ImageResponse } from "next/og";

import { getCategory } from "@/lib/categories";
import { getProjectBySlug, settle, type ProjectPageData } from "@/lib/data";
import { OG_COLORS, OG_SIZE, Suit, TableDecor, ogFonts } from "@/lib/og";
import { safeDecode } from "@/lib/slug";
import { site } from "@/lib/site";

export const alt = `A project by ${site.name} (${site.handle})`;
export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

function titleFromSlug(slug: string) {
  return safeDecode(slug).replace(/[-_]+/g, " ").trim() || "Project";
}

function CornerIndex({ rank, suit, color, flipped = false }: { rank: string; suit: string; color: string; flipped?: boolean }) {
  return (
    <div
      style={{
        position: "absolute",
        ...(flipped ? { right: 26, bottom: 22, transform: "rotate(180deg)" } : { left: 26, top: 22 }),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        color,
      }}
    >
      <div style={{ display: "flex", fontSize: 40, lineHeight: 1 }}>{rank}</div>
      <Suit suit={suit} size={34} color={color} />
    </div>
  );
}

export default async function ProjectOpengraphImage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // A preview image must never fail: fall back to a name derived from the URL.
  const { data } = await settle<ProjectPageData | null>(() => getProjectBySlug(name), null, {
    neverThrow: true,
  });

  const project = data?.project;
  const title = (project?.name ?? titleFromSlug(name)).toUpperCase();
  const category = getCategory(project?.categories[0]);
  const suit = category?.suit ?? "♠";
  const accent = category?.hex ?? OG_COLORS.ink;
  const rank = project?.rank ?? "A";
  const techs = (project?.technologies ?? []).slice(0, 4);
  // The pixel face is ~0.8em per character with tracking; ~640px of room per line.
  const titleSize =
    title.length <= 8 ? 92 : title.length <= 12 ? 64 : title.length <= 20 ? 54 : 44;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: OG_COLORS.table,
          fontFamily: "Pixel",
          color: OG_COLORS.ink,
        }}
      >
        <TableDecor />

        {/* Card back peeking out behind */}
        <div
          style={{
            position: "absolute",
            left: 830,
            top: 120,
            width: 270,
            height: 390,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: OG_COLORS.red,
            border: "6px solid #000",
            borderRadius: 20,
            boxShadow: "12px 12px 0 0 #000",
            transform: "rotate(9deg)",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 14,
              top: 14,
              right: 14,
              bottom: 14,
              display: "flex",
              border: "4px solid rgba(255,255,255,0.45)",
              borderRadius: 12,
            }}
          />
          <div
            style={{
              width: 92,
              height: 92,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "4px solid rgba(255,255,255,0.8)",
              transform: "rotate(45deg)",
            }}
          >
            <div style={{ display: "flex", fontSize: 44, color: "#fff", transform: "rotate(-45deg)" }}>T</div>
          </div>
        </div>

        {/* The project card */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 80,
            width: 800,
            height: 470,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "40px 80px",
            background: OG_COLORS.card,
            border: "6px solid #000",
            borderRadius: 22,
            boxShadow: "18px 18px 0 0 #000",
            transform: "rotate(-2deg)",
          }}
        >
          <CornerIndex rank={rank} suit={suit} color={accent} />
          <CornerIndex rank={rank} suit={suit} color={accent} flipped />

          <div style={{ display: "flex", marginBottom: 22 }}>
            <div
              style={{
                display: "flex",
                padding: "4px 12px",
                fontSize: 20,
                letterSpacing: 4,
                background: OG_COLORS.green,
                border: "3px solid #000",
              }}
            >
              {category ? category.label.toUpperCase() : "PROJECT"}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              letterSpacing: 4,
              lineHeight: 1.15,
              marginBottom: 28,
              borderLeft: `10px solid ${accent}`,
              paddingLeft: 22,
            }}
          >
            {title}
          </div>

          {techs.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap" }}>
              {techs.map((tech) => (
                <div
                  key={tech}
                  style={{
                    display: "flex",
                    marginRight: 12,
                    marginBottom: 10,
                    padding: "5px 12px",
                    fontSize: 20,
                    letterSpacing: 3,
                    border: "3px solid rgba(0,0,0,0.25)",
                  }}
                >
                  {tech.toUpperCase()}
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", marginTop: 18, fontSize: 22, letterSpacing: 4, opacity: 0.55 }}>
            {`${site.name.toUpperCase()} / ${site.handle.toUpperCase()}`}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}

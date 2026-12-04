import { ImageResponse } from "next/og";
import { OG_COLORS, OG_SIZE, Suit, TableDecor, ogFonts } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name} (${site.handle}): ${site.role} & ${site.secondaryRole}`;
export const size = OG_SIZE;
export const contentType = "image/png";

function HandCard({
  label,
  suit,
  color,
  left,
  top,
  rotate,
}: {
  label: string;
  suit: string;
  color: string;
  left: number;
  top: number;
  rotate: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: 200,
        height: 290,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 18,
        background: OG_COLORS.card,
        border: "6px solid #000",
        borderRadius: 18,
        boxShadow: "12px 12px 0 0 #000",
        transform: `rotate(${rotate}deg)`,
        color,
      }}
    >
      <div style={{ display: "flex", fontSize: 26, letterSpacing: 3 }}>{label}</div>
      <Suit suit={suit} size={104} color={color} />
      <div style={{ display: "flex", fontSize: 26, letterSpacing: 3, transform: "rotate(180deg)" }}>
        {label}
      </div>
    </div>
  );
}

export default async function OpengraphImage() {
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

        {/* The intro card */}
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 92,
            width: 720,
            height: 446,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "46px 54px",
            background: OG_COLORS.paper,
            border: "6px solid #000",
            boxShadow: "18px 18px 0 0 #000",
            transform: "rotate(-2deg)",
          }}
        >
          {/* "aka" stamp pinned to the corner so it never competes with the name */}
          <div
            style={{
              position: "absolute",
              top: 30,
              right: 34,
              display: "flex",
              padding: "5px 12px",
              fontSize: 22,
              letterSpacing: 3,
              whiteSpace: "nowrap",
              background: OG_COLORS.green,
              border: "3px solid #000",
              boxShadow: "4px 4px 0 0 #000",
              transform: "rotate(4deg)",
            }}
          >
            AKA {site.handle.toUpperCase()}
          </div>

          <div style={{ display: "flex", fontSize: 104, letterSpacing: 10, lineHeight: 1 }}>
            {site.name.toUpperCase()}
          </div>

          <div style={{ display: "flex", flexDirection: "column", borderLeft: `8px solid ${OG_COLORS.green}`, paddingLeft: 22 }}>
            <div style={{ display: "flex", fontSize: 38, letterSpacing: 4, lineHeight: 1.2 }}>
              {site.role.toUpperCase()}
            </div>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 3, lineHeight: 1.2, opacity: 0.65 }}>
              & {site.secondaryRole.toUpperCase()}
            </div>
          </div>

          <div style={{ display: "flex" }}>
            {["WEB", "MACHINE LEARNING", "QUANTUM"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  marginRight: 14,
                  padding: "6px 14px",
                  fontSize: 20,
                  letterSpacing: 3,
                  border: "3px solid #000",
                  background: "rgba(0,0,0,0.06)",
                }}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* The hand */}
        <HandCard label="PROJECTS" suit="♣" color={OG_COLORS.ink} left={850} top={150} rotate={-8} />
        <HandCard label="RESEARCH" suit="♥" color={OG_COLORS.red} left={955} top={196} rotate={8} />
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}

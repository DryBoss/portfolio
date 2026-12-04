import { ImageResponse } from "next/og";
import { OG_COLORS, Suit } from "@/lib/og";

// Home-screen icon for iOS (which doesn't use SVG favicons): a tilted card.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: OG_COLORS.table,
        }}
      >
        <div
          style={{
            width: 106,
            height: 142,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: OG_COLORS.card,
            border: "7px solid #000",
            borderRadius: 14,
            boxShadow: `8px 8px 0 0 ${OG_COLORS.green}`,
            transform: "rotate(-6deg)",
          }}
        >
          <Suit suit="♠" size={70} color={OG_COLORS.ink} />
        </div>
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const bars: Array<[number, string]> = [
    [62, "#b79cff"],
    [108, "#eeff41"],
    [80, "#b79cff"],
    [46, "#eeff41"],
  ];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 12, background: "#120c2e", paddingBottom: 34 }}>
        {bars.map(([h, color], i) => (
          <div key={i} style={{ width: 22, height: h, background: color, borderRadius: 5 }} />
        ))}
      </div>
    ),
    size
  );
}

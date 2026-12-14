import { ImageResponse } from "next/og";

// Favicon: "P" en tinta sobre cian, con el punto naranja del logo.
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#15C2DB", borderRadius: 14, position: "relative" }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: "#13212B", letterSpacing: -2, marginTop: -2 }}>P</div>
        <div style={{ position: "absolute", width: 10, height: 10, borderRadius: 10, background: "#F08A24", right: 13, bottom: 15 }} />
      </div>
    ),
    size
  );
}

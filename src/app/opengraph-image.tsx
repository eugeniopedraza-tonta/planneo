import { ImageResponse } from "next/og";

// Imagen al compartir el enlace (WhatsApp, redes). Sistema crema + cian + un naranja.
export const alt = "Planneo — Proveedores para eventos en Monterrey";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "#FAF7F1", color: "#13212B" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
          <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: -1.5 }}>Planneo</div>
          <div style={{ width: 14, height: 14, borderRadius: 14, background: "#F08A24", marginBottom: 14 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 70, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2.5, maxWidth: 980 }}>
            Encuentra el proveedor perfecto para tu evento.
          </div>
          <div style={{ fontSize: 30, color: "#55646F" }}>Salones, banquete, música, foto y más en Monterrey</div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["Bodas", "XV años", "Corporativos", "Graduaciones"].map((x) => (
            <div key={x} style={{ display: "flex", fontSize: 24, fontWeight: 600, padding: "10px 22px", borderRadius: 999, background: "#E3F6FA", color: "#0B6E7F" }}>{x}</div>
          ))}
        </div>
      </div>
    ),
    size
  );
}

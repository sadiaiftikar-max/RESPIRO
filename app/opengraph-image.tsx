import { ImageResponse } from "next/og";

// La imagen que aparece al compartir el enlace (colores de FICHA-ARTE.md).
export const alt = "RESPIRO: tu día en hasta 3 tareas y cero rojo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagen() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#EAF2EC", color: "#1F2A24" }}>
        <div style={{ display: "flex", width: 150, height: 150, borderRadius: 150, border: "18px solid #3F7461", marginBottom: 40 }} />
        <div style={{ display: "flex", fontSize: 40, letterSpacing: 10, color: "#2F5E4E" }}>RESPIRO</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, marginTop: 20 }}>Tu día en hasta 3 tareas</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, color: "#3F7461" }}>y cero rojo</div>
      </div>
    ),
    size,
  );
}

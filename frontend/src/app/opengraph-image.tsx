import { ImageResponse } from "next/og";
import { SITE } from "@/lib/constants";

export const runtime = "nodejs";
export const alt = SITE.fullName;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #00704A 0%, #005537 60%, #00331F 100%)",
          padding: "72px 80px",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 9999,
              border: "3px solid rgba(255,255,255,.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 700,
              color: "#00704A",
              background: "#FFFFFF",
            }}
          >
            NQ
          </div>
          <div style={{ fontSize: 30, letterSpacing: 4, textTransform: "uppercase", opacity: 0.85 }}>
            Sejak 1994 · Banyumanik, Semarang
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.08, maxWidth: 980 }}>
            {SITE.name}
          </div>
          <div style={{ fontSize: 36, opacity: 0.9, maxWidth: 900 }}>
            Snack, nasi kotak, kue kering &amp; paket acara untuk momen spesial Anda.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,.35)",
            paddingTop: 28,
            fontSize: 28,
            opacity: 0.85,
          }}
        >
          <span>Catering · Snack · Kue Kering</span>
          <span>{SITE.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

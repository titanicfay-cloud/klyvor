
import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "KLYVOR — Beyond What's Possible";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: "#0B1020",
          color: "white",
          fontFamily: "Arial",
          padding: "68px",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-100px",
            top: "-170px",
            width: "650px",
            height: "650px",
            borderRadius: "50%",
            border: "1px solid rgba(0,212,255,0.2)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "30px",
            top: "20px",
            width: "440px",
            height: "440px",
            borderRadius: "50%",
            border: "1px solid rgba(124,92,252,0.3)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "145px",
            top: "135px",
            width: "220px",
            height: "220px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, #8B7CFF 0%, #00D4FF 30%, rgba(11,16,32,0) 72%)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            zIndex: 2,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                fontSize: "62px",
                fontWeight: 900,
                color: "#00D4FF",
                letterSpacing: "-5px",
              }}
            >
              K
            </div>
            <div
              style={{
                fontSize: "35px",
                fontWeight: 800,
                letterSpacing: "5px",
              }}
            >
              KLYVOR
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                fontSize: "19px",
                color: "#00D4FF",
                letterSpacing: "5px",
                fontWeight: 700,
              }}
            >
              YOUR PROFESSIONAL WORLD, CONNECTED
            </div>
            <div
              style={{
                fontSize: "76px",
                lineHeight: 1.05,
                fontWeight: 800,
                letterSpacing: "-3px",
                maxWidth: "760px",
              }}
            >
              Beyond What's Possible.
            </div>
            <div
              style={{
                fontSize: "25px",
                color: "#AAB6CE",
                maxWidth: "690px",
                lineHeight: 1.4,
              }}
            >
              One powerful workspace for your projects, clients, documents and
              professional tools.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid rgba(148,163,184,0.25)",
              paddingTop: "22px",
              fontSize: "18px",
              color: "#94A3B8",
            }}
          >
            <div>KLYVOR · International Professional Operating Platform</div>
            <div style={{ color: "#00D4FF" }}>klyvortech.vercel.app</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

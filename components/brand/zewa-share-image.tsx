import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/seo/site-metadata";
import { BRAND_COLORS, ZewaSymbol } from "./zewa-symbol";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

const ACCENT_COLORS = { petroleum: "#167c72", amber: "#e9b44c", muted: "#c9d4e0" } as const;

/** Imagen 1200×630 con el logo y la propuesta de valor, para las convenciones `opengraph-image` y `twitter-image`. */
export function renderZewaShareImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: `linear-gradient(135deg, ${BRAND_COLORS.navy} 0%, #0f1d2f 60%, ${ACCENT_COLORS.petroleum} 140%)`,
          color: BRAND_COLORS.white,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <ZewaSymbol size={112} background={BRAND_COLORS.translucent} />
          <span style={{ fontSize: 72, fontWeight: 700, letterSpacing: 14 }}>{SITE_NAME}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <span style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.15, maxWidth: 960 }}>
            {SITE_TAGLINE}
          </span>
          <span style={{ fontSize: 28, lineHeight: 1.4, color: ACCENT_COLORS.muted, maxWidth: 980 }}>
            {SITE_DESCRIPTION}
          </span>
        </div>

        <div style={{ display: "flex", width: 160, height: 8, borderRadius: 4, background: ACCENT_COLORS.amber }} />
      </div>
    ),
    SHARE_IMAGE_SIZE,
  );
}

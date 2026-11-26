import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { serverEnv } from "@/lib/env/server-env";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/seo/site-metadata";
import { cn } from "@/lib/utils";

const SHARE_TITLE = `${SITE_NAME} | ${SITE_TAGLINE}`;

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  metadataBase: new URL(serverEnv.SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "ZEWA | Gestión integral de propiedad horizontal",
    template: "%s | ZEWA",
  },
  description:
    "ZEWA conecta la gestión administrativa, financiera, jurídica, contractual y documental de tu copropiedad en una sola plataforma. La gestión de tu copropiedad, bajo control.",
  openGraph: {
    title: SHARE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={cn("h-full antialiased font-sans", inter.variable, manrope.variable)}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

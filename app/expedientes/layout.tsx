import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/app-providers";

export const metadata: Metadata = {
  title: "Expediente sancionatorio",
  robots: { index: false, follow: false },
};

/** Zona pública del expediente (enlaces de los correos, sin sesión). */
export default function PublicCaseLayout({ children }: LayoutProps<"/expedientes">) {
  return (
    <AppProviders>
      <main className="min-h-dvh bg-subtle px-4 py-8 sm:py-12">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 rounded-card border border-line bg-white p-5 shadow-card sm:p-8">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-ink-soft">Notificación enviada a través de ZEWA</p>
      </main>
    </AppProviders>
  );
}

import { Download, FileCheck2, FileText } from "lucide-react";
import { Fact } from "@/components/shared/fact";
import { buttonVariants } from "@/components/ui/button";
import { formatDateTime, formatFileSize } from "@/lib/format";
import type { SignedMinutes } from "../types/council-sessions.types";

interface ClosedMinutesPanelProps {
  signedMinutes: SignedMinutes;
  /** URL del acta tal como se cargó, sin la hoja de firmas. */
  originalUrl: string;
  closedAt: string | null;
}

/** Etapa «Cerrada»: el acta firmada (acta + hoja de firmas) y el acta original. */
export function ClosedMinutesPanel({ signedMinutes, originalUrl, closedAt }: ClosedMinutesPanelProps) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-petrol/30 bg-white p-5 shadow-card sm:p-6">
      <header className="flex items-start gap-3">
        <FileCheck2 className="mt-0.5 size-5 shrink-0 text-petrol" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h3 className="type-h4 text-navy">Acta firmada</h3>
          <p className="text-sm text-ink-soft">
            Todos los firmantes respondieron y la sesión quedó cerrada
            {closedAt ? ` el ${formatDateTime(closedAt)}` : ""}. El acta firmada une el acta cargada con la hoja de
            firmas, que incluye las firmas y los comentarios de todos los firmantes.
          </p>
        </div>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        <Fact label="Archivo">
          <span className="flex items-center gap-1.5 break-all font-normal">
            <FileText className="size-4 shrink-0 text-petrol" aria-hidden="true" />
            {signedMinutes.fileName} ({formatFileSize(signedMinutes.sizeBytes)})
          </span>
        </Fact>
        <Fact label="Huella del acta firmada (SHA-256)">
          <span className="break-all font-mono text-xs font-normal">{signedMinutes.sha256}</span>
        </Fact>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href={signedMinutes.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: "sm" })}
        >
          <Download data-icon="inline-start" aria-hidden="true" />
          Descargar acta firmada
        </a>
        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <FileText data-icon="inline-start" aria-hidden="true" />
          Acta original
        </a>
      </div>
    </section>
  );
}

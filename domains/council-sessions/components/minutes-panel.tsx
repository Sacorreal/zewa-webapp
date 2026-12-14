"use client";

import { ExternalLink, FileText, RefreshCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { DocumentFileField } from "@/components/shared/document-file-field";
import { Fact } from "@/components/shared/fact";
import { FormAlert } from "@/components/shared/form-alert";
import { UploadProgress } from "@/components/shared/upload-progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDateTime, formatFileSize } from "@/lib/format";
import { isPdfFile, PDF_ACCEPT_ATTRIBUTE } from "@/lib/validation/pdf";
import { useMinutesUpload } from "../hooks/use-council-sessions.hooks";
import type { CouncilSessionDetail, SessionMinutes } from "../types/council-sessions.types";
import { MINUTES_MAX_BYTES } from "../validations/council-session.schema";

/** Mensaje de cortesía; zewa-api vuelve a validar y comprueba que el PDF sea legible. */
function minutesFileError(file: File | undefined): string | undefined {
  if (!file) return "Elige el PDF del acta.";
  if (file.size === 0) return "El archivo está vacío.";
  if (!isPdfFile(file)) return "El acta debe ser un archivo PDF.";
  if (file.size > MINUTES_MAX_BYTES) return `El acta admite archivos de hasta ${formatFileSize(MINUTES_MAX_BYTES)}.`;
  return undefined;
}

interface MinutesPanelProps {
  session: CouncilSessionDetail;
  /** Gestión de sesiones (solo el Consejo): cargar y reemplazar el acta. */
  canManage: boolean;
}

/** Paso «Acta»: carga con número asignado al confirmar, consulta y reemplazo antes de enviar a firma. */
export function MinutesPanel({ session, canManage }: MinutesPanelProps) {
  const [replacing, setReplacing] = useState(false);
  const { minutes, canUploadMinutes } = session;
  const canUpload = canManage && canUploadMinutes;

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="type-h4 text-navy">Acta</h3>
          <p className="text-sm text-ink-soft">
            {minutes
              ? "El acta se puede reemplazar, conservando su número, hasta enviarla a firma."
              : "El número del acta (ACTA-CA-AAAA-NNN) se asigna al cargarla, con el año de la sesión."}
          </p>
        </div>
        {minutes && canUpload && !replacing && (
          <Button variant="outline" size="sm" onClick={() => setReplacing(true)}>
            <RefreshCw data-icon="inline-start" aria-hidden="true" />
            Reemplazar acta
          </Button>
        )}
      </header>

      {minutes && <MinutesSummary minutes={minutes} />}

      {canUpload && (!minutes || replacing) && (
        <MinutesUploadForm
          sessionId={session.id}
          replacing={minutes !== null}
          minutesCode={minutes?.code}
          onDone={() => setReplacing(false)}
          onCancel={minutes ? () => setReplacing(false) : undefined}
        />
      )}

      {!minutes && !canUploadMinutes && session.status !== "CANCELLED" && (
        <p className="text-sm text-ink-soft">Podrás cargar el acta después de celebrada la sesión.</p>
      )}
      {!minutes && canUploadMinutes && !canManage && (
        <p className="text-sm text-ink-soft">El acta la carga un miembro del consejo.</p>
      )}
    </section>
  );
}

function MinutesSummary({ minutes }: { minutes: SessionMinutes }) {
  return (
    <div className="grid gap-5 sm:grid-cols-4">
      <Fact label="Número del acta">
        <span className="tabular-nums">{minutes.code}</span>
      </Fact>
      <Fact label="Archivo">
        <span className="flex items-center gap-1.5 break-all font-normal">
          <FileText className="size-4 shrink-0 text-petrol" aria-hidden="true" />
          {minutes.fileName} ({formatFileSize(minutes.sizeBytes)})
        </span>
      </Fact>
      <Fact label="Cargada">
        <span className="font-normal">
          {formatDateTime(minutes.uploadedAt)}
          {minutes.uploadedByName && ` · ${minutes.uploadedByName}`}
        </span>
      </Fact>
      <div className="flex items-end">
        <a
          href={minutes.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <ExternalLink data-icon="inline-start" aria-hidden="true" />
          Ver acta
        </a>
      </div>
    </div>
  );
}

interface MinutesUploadFormProps {
  sessionId: string;
  replacing: boolean;
  minutesCode?: string;
  onDone: () => void;
  onCancel?: () => void;
}

function MinutesUploadForm({ sessionId, replacing, minutesCode, onDone, onCancel }: MinutesUploadFormProps) {
  const [file, setFile] = useState<File>();
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const upload = useMinutesUpload(sessionId);

  function choose(next: File | undefined) {
    setFile(next);
    setError(undefined);
  }

  function review() {
    const message = minutesFileError(file);
    setError(message);
    if (!message) setConfirming(true);
  }

  function send() {
    if (!file) return;
    setConfirming(false);
    upload.mutate(file, {
      onSuccess: () => {
        toast.success(replacing ? "Acta reemplazada; conserva su número." : "Acta cargada y numerada.");
        setFile(undefined);
        onDone();
      },
    });
  }

  return (
    <div className="flex flex-col gap-4 border-t border-line pt-4">
      <FormAlert message={upload.error?.message} />
      <DocumentFileField
        label={replacing ? "Nuevo PDF del acta" : "PDF del acta"}
        hint="Solo PDF, hasta 20 MB. No se admiten archivos protegidos con contraseña."
        placeholder="Elegir el PDF del acta"
        accept={PDF_ACCEPT_ATTRIBUTE}
        file={file}
        onFileChange={choose}
        error={error}
        disabled={upload.isPending}
      />
      {upload.isPending && <UploadProgress progress={upload.progress} />}
      <div className="flex flex-wrap gap-2">
        <Button onClick={review} disabled={upload.isPending}>
          {replacing ? "Reemplazar acta" : "Cargar acta"}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={upload.isPending}>
            Cancelar
          </Button>
        )}
      </div>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={replacing ? "Reemplazar el acta" : "Cargar el acta"}
        description={
          replacing
            ? `El nuevo archivo reemplaza al actual y conserva el número ${minutesCode ?? ""}. El archivo anterior se elimina.`
            : "Al cargar el acta se le asigna el siguiente número del año de la sesión, que no cambia aunque después la reemplaces. Si la sesión fue convocada, se cierran las respuestas de asistencia."
        }
        confirmLabel={replacing ? "Reemplazar" : "Cargar acta"}
        onConfirm={send}
      />
    </div>
  );
}

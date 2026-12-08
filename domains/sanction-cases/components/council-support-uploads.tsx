"use client";

import { useState } from "react";
import { AttachmentsField, type UploadedAttachment } from "@/components/shared/attachments-field";
import { caseAttachmentSteps } from "../hooks/use-sanction-case.hooks";
import type { TenantAttachmentOrigin } from "../types/sanction-case.types";
import { CASE_ATTACHMENT_ACCEPT, CASE_LIMITS, caseAttachmentError } from "../validations/sanction-case.schema";

type SupportOrigin = Extract<TenantAttachmentOrigin, "COUNCIL_SUPPORT" | "JUDICIAL">;

const COPY: Record<SupportOrigin, { title: string; description: string }> = {
  COUNCIL_SUPPORT: {
    title: "Soportes del Consejo",
    description: "Documentos que sustentan la decisión (actas, pruebas). Quedan en el expediente.",
  },
  JUDICIAL: {
    title: "Documentos del proceso judicial",
    description: "Demanda, autos u otras piezas del proceso ante el juez civil.",
  },
};

/** Carga libre de soportes del Consejo en las etapas que lo permiten. */
export function CouncilSupportUploads({
  processId,
  origin,
}: {
  processId: string;
  origin: SupportOrigin;
}) {
  const [uploaded, setUploaded] = useState<UploadedAttachment[]>([]);
  const copy = COPY[origin];
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="font-heading text-lg font-semibold text-navy">{copy.title}</h2>
        <p className="text-sm text-ink-soft">{copy.description}</p>
      </header>
      <AttachmentsField
        id={`support-${origin.toLowerCase()}`}
        label="Adjuntar documento"
        hint="PDF, JPG o PNG de hasta 20 MB. Un documento confirmado no se puede quitar."
        accept={CASE_ATTACHMENT_ACCEPT}
        max={CASE_LIMITS.attachmentsPerStage}
        value={uploaded}
        onChange={setUploaded}
        validate={caseAttachmentError}
        stepsFor={(file) => caseAttachmentSteps(processId, origin, file)}
      />
    </section>
  );
}

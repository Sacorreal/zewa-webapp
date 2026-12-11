import { Paperclip } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { formatCalendarDate, formatDateTime, formatFileSize } from "@/lib/format";
import {
  ATTACHMENT_ORIGIN_LABELS,
  COUNCIL_DECISION_LABELS,
  SUBMISSION_KIND_LABELS,
} from "../content/sanction-case-labels";
import type { CaseAttachment, CaseSubmission, SanctionCase } from "../types/sanction-case.types";
import { PhysicalSubmissionDialog } from "./physical-submission-dialog";

function AttachmentLinks({ attachments }: { attachments: CaseAttachment[] }) {
  if (!attachments.length) return null;
  return (
    <ul className="flex flex-col gap-1">
      {attachments.map((attachment) => (
        <li key={attachment.id} className="flex items-center gap-2 text-sm">
          <Paperclip className="size-4 text-ink-soft" aria-hidden="true" />
          <a href={attachment.url} target="_blank" rel="noreferrer" className="text-petrol hover:underline">
            {attachment.fileName}
          </a>
          <span className="text-xs text-ink-soft">
            {ATTACHMENT_ORIGIN_LABELS[attachment.origin]} · {formatFileSize(attachment.sizeBytes)}
          </span>
        </li>
      ))}
    </ul>
  );
}

const ORIGIN_OF_SUBMISSION = { DEFENSE: "DEFENSE", APPEAL: "APPEAL" } as const;

/** Cómo llegó el escrito: por el formulario o radicado en físico (con quién lo registró). */
function submissionOrigin(submission: CaseSubmission): string {
  if (submission.channel === "ONLINE") return `Formulario · ${formatDateTime(submission.submittedAt)}`;
  const recorder = submission.recordedByName ? ` · registrado por ${submission.recordedByName}` : "";
  return `Radicado en físico el ${formatCalendarDate(submission.filedOn)}${recorder}`;
}

/** Escritos del investigado, pruebas y soportes del expediente. */
export function CaseSubmissions({
  sanctionCase,
  canRecordPhysical,
}: {
  sanctionCase: SanctionCase;
  canRecordPhysical: boolean;
}) {
  const { submissions, attachments, physicalSubmission } = sanctionCase;
  const others = attachments.filter(({ origin }) => origin !== "DEFENSE" && origin !== "APPEAL");
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader title="Escritos y pruebas" description="Descargos, recursos y soportes del expediente." />
      {canRecordPhysical && physicalSubmission && (
        <PhysicalSubmissionDialog processId={sanctionCase.process.id} stage={physicalSubmission} />
      )}
      {submissions.length === 0 && others.length === 0 && (
        <p className="text-sm text-ink-soft">Aún no hay escritos ni pruebas.</p>
      )}
      {submissions.map((submission) => (
        <article key={submission.kind} className="flex flex-col gap-2 rounded-md bg-subtle p-4">
          <p className="text-sm font-medium text-navy">
            {SUBMISSION_KIND_LABELS[submission.kind]}
          </p>
          <p className="text-xs text-ink-soft">{submissionOrigin(submission)}</p>
          <p className="whitespace-pre-line text-sm text-ink">{submission.statement}</p>
          <AttachmentLinks
            attachments={attachments.filter(({ origin }) => origin === ORIGIN_OF_SUBMISSION[submission.kind])}
          />
        </article>
      ))}
      <AttachmentLinks attachments={others} />
    </section>
  );
}

/** Decisiones del Consejo registradas (una por etapa). */
export function CaseDecisions({ sanctionCase }: { sanctionCase: SanctionCase }) {
  if (!sanctionCase.decisions.length) return null;
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader title="Decisiones del Consejo" />
      {sanctionCase.decisions.map((decision) => (
        <article key={decision.id} className="flex flex-col gap-1 border-b border-line pb-3 last:border-0 last:pb-0">
          <p className="text-sm font-medium text-navy">{COUNCIL_DECISION_LABELS[decision.decision]}</p>
          <p className="text-xs text-ink-soft">
            Acta {decision.minutesNumber} · sesión del {formatCalendarDate(decision.sessionDate)}
          </p>
          {decision.finalComment && (
            <p className="whitespace-pre-line text-sm text-ink">{decision.finalComment}</p>
          )}
          {decision.notes && <p className="text-xs text-ink-soft">{decision.notes}</p>}
        </article>
      ))}
    </section>
  );
}

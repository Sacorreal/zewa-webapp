import { FileText } from "lucide-react";
import { Fact } from "@/components/shared/fact";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { modifierWording } from "../../content/psc-classification-labels";
import type { PscCaseDocument } from "../../types/psc-case.types";
import type { ClassificationConfirmation } from "../../types/psc-classification.types";
import { ConciliationNote } from "./fine-calculation-summary";

/** Clasificación confirmada por el Consejo, con la decisión de conciliación y el auto de apertura. */
export function ClassificationOutcomeCard({
  confirmation,
  documents,
}: {
  confirmation: ClassificationConfirmation;
  documents: PscCaseDocument[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Fact label="Conducta">{confirmation.conductName}</Fact>
        <Fact label="Agravantes y atenuantes">
          {confirmation.modifiers.length ? confirmation.modifiers.map(modifierWording).join(", ") : "Ninguno"}
        </Fact>
        <Fact label="Confirmó">
          {confirmation.confirmedByName ?? "Consejero"} · {formatDateTime(confirmation.confirmedAt)}
        </Fact>
        <Fact label="Origen">{confirmation.classificationId ? "Propuesta del agente" : "Clasificación manual"}</Fact>
      </div>
      {confirmation.justification && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Justificación</span>
          <p className="whitespace-pre-line text-sm text-navy">{confirmation.justification}</p>
        </div>
      )}
      {confirmation.conciliation && <ConciliationNote conciliation={confirmation.conciliation} />}
      <p className="text-xs text-ink-soft">El valor de la multa lo fija el Consejo al enviar la citación a descargos.</p>
      {documents.length > 0 && (
        <ul className="flex flex-col gap-2">
          {documents.map((document) => (
            <li key={document.id}>
              <a
                href={document.url}
                target="_blank"
                rel="noreferrer"
                className="flex w-fit items-center gap-2 text-sm font-medium text-petrol hover:underline"
              >
                <FileText className="size-4" aria-hidden="true" />
                {document.title} · {formatCalendarDate(document.issuedOn)}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { FileText } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import { StatusPill } from "@/components/shared/status-pill";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { DELIVERY_STATUS_LABELS, RECIPIENT_ROLE_LABELS } from "../content/sanction-case-labels";
import type { SanctionCase } from "../types/sanction-case.types";
import { PhysicalNoticeDialog } from "./physical-notice-dialog";

/** Actos expedidos con su descarga y la constancia de entrega por destinatario. */
export function CaseDocuments({
  sanctionCase,
  canRecordNotices,
}: {
  sanctionCase: SanctionCase;
  canRecordNotices: boolean;
}) {
  const { documents, process } = sanctionCase;
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <SectionHeader title="Documentos y notificaciones" description="Actos expedidos y su entrega a cada destinatario." />
      {documents.length === 0 && <p className="text-sm text-ink-soft">Aún no se han expedido documentos.</p>}
      {documents.map((document) => (
        <article key={document.id} className="flex flex-col gap-3 border-b border-line pb-4 last:border-0 last:pb-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <FileText className="mt-0.5 size-4 text-petrol" aria-hidden="true" />
              <div>
                <a href={document.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-navy hover:underline">
                  {document.title}
                </a>
                <p className="text-xs text-ink-soft">
                  Expedido el {formatCalendarDate(document.issuedOn)}
                  {document.notifiedOn
                    ? ` · notificado el ${formatCalendarDate(document.notifiedOn)}`
                    : " · sin notificación efectiva"}
                </p>
              </div>
            </div>
            {canRecordNotices && !document.notifiedOn && document.kind !== "ACCOUNTING_ORDER" && (
              <PhysicalNoticeDialog processId={process.id} documentId={document.id} documentTitle={document.title} />
            )}
          </div>
          {document.deliveries.length > 0 && (
            <ul className="flex flex-col gap-1.5 pl-6">
              {document.deliveries.map((delivery) => (
                <li key={delivery.id} className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                  <StatusPill {...DELIVERY_STATUS_LABELS[delivery.status]} />
                  <span className="text-ink">{delivery.recipientName}</span>
                  <span>({RECIPIENT_ROLE_LABELS[delivery.recipientRole]}, {delivery.recipientEmail})</span>
                  {delivery.deliveredAt && <span>· {formatDateTime(delivery.deliveredAt)}</span>}
                  {delivery.failureReason && <span className="text-destructive">· {delivery.failureReason}</span>}
                </li>
              ))}
            </ul>
          )}
          {document.physicalNotices.map((notice) => (
            <p key={notice.id} className="pl-6 text-xs text-ink-soft">
              Notificación física el {formatCalendarDate(notice.notifiedOn)}
              {notice.receivedBy && ` · recibió ${notice.receivedBy}`}
            </p>
          ))}
        </article>
      ))}
    </section>
  );
}

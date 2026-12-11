import { FileText, Paperclip } from "lucide-react";
import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { TenantLogo } from "@/components/shared/tenant-logo";
import { buttonVariants } from "@/components/ui/button";
import { SANCTION_STATUS_LABELS, sanctionTypeLabel } from "@/domains/sanction-processes/content/sanction-labels";
import { formatCalendarDate, formatDateTime } from "@/lib/format";
import { RESPONDENT_CAPACITY_LABELS, sanctionOutcomeWording } from "../content/sanction-case-labels";
import type { PublicCase, PublicForm } from "../types/sanction-case.types";

/** Encabezado con la marca del conjunto (la notificación es a su nombre). */
export function PublicCaseHeader({ sanctionCase, title }: { sanctionCase: PublicCase; title: string }) {
  return (
    <header className="flex flex-col gap-4 border-b border-line pb-5">
      <div className="flex items-center gap-3">
        <TenantLogo name={sanctionCase.tenant.name} logoUrl={sanctionCase.tenant.logoUrl} className="size-12" />
        <p className="font-heading text-lg font-semibold text-navy">{sanctionCase.tenant.name}</p>
      </div>
      <div>
        <h1 className="font-heading text-2xl font-semibold text-navy">{title}</h1>
        <p className="text-sm text-ink-soft">
          Expediente {sanctionCase.processCode} · {sanctionCase.unitLocation}
        </p>
      </div>
    </header>
  );
}

function FormLink({ href, form, label }: { href: string; form: PublicForm; label: string }) {
  if (form.submittedAt) {
    return <p className="text-sm text-ink-soft">{label}: enviado el {formatDateTime(form.submittedAt)}.</p>;
  }
  if (!form.open) return null;
  return (
    <Link href={href} className={buttonVariants({ className: "w-fit" })}>
      {label}
      {form.until && ` (hasta el ${formatCalendarDate(form.until)})`}
    </Link>
  );
}

/** Consulta del expediente: estado, fechas, documentos y paso a paso. */
export function PublicCaseView({ sanctionCase, basePath }: { sanctionCase: PublicCase; basePath: string }) {
  const { dates, sanction } = sanctionCase;
  const facts: [string, string | null][] = [
    ["Notificación de la citación", formatCalendarDate(dates.summonsNotifiedOn)],
    ["Fecha límite de descargos", formatCalendarDate(dates.defenseDeadline)],
    ["Resolución", dates.resolutionNumber],
    ["Notificación de la resolución", formatCalendarDate(dates.resolutionNotifiedOn)],
    ["Fecha límite de reposición", formatCalendarDate(dates.appealDeadline)],
    ["Vencimiento de impugnación judicial", formatCalendarDate(dates.judicialDeadline)],
  ];
  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-soft">Tipo</p>
          <p className="text-sm text-navy">{sanctionTypeLabel(sanctionCase.type)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-soft">Estado</p>
          <StatusPill {...SANCTION_STATUS_LABELS[sanctionCase.status]} />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-ink-soft">
            {RESPONDENT_CAPACITY_LABELS[sanctionCase.respondentCapacity]}
          </p>
          <p className="text-sm text-navy">{sanctionCase.respondentNames}</p>
        </div>
        {sanction && (
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">
              {sanction.kind === "PECUNIARY" ? "Valor de la sanción" : "Sanción"}
            </p>
            <p className="text-sm text-navy">{sanctionOutcomeWording(sanction)}</p>
          </div>
        )}
        <div className="sm:col-span-2">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Motivo</p>
          <p className="text-sm text-navy">{sanctionCase.reason}</p>
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <FormLink href={`${basePath}/descargos`} form={sanctionCase.defenseForm} label="Presentar descargos" />
        <FormLink href={`${basePath}/reposicion`} form={sanctionCase.appealForm} label="Presentar recurso de reposición" />
      </div>

      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {facts
          .filter(([, value]) => value && value !== "—")
          .map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-ink-soft">{label}</dt>
              <dd className="font-medium text-navy">{value}</dd>
            </div>
          ))}
      </dl>

      {sanctionCase.documents.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-navy">Documentos</h2>
          <ul className="flex flex-col gap-1.5">
            {sanctionCase.documents.map((document) => (
              <li key={document.id} className="flex items-center gap-2 text-sm">
                <FileText className="size-4 text-petrol" aria-hidden="true" />
                <a href={document.url} target="_blank" rel="noreferrer" className="text-petrol hover:underline">
                  {document.title}
                </a>
                <span className="text-xs text-ink-soft">{formatCalendarDate(document.issuedOn)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sanctionCase.evidence.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-heading text-lg font-semibold text-navy">Pruebas</h2>
          <ul className="flex flex-col gap-1.5">
            {sanctionCase.evidence.map((item) => (
              <li key={item.label} className="flex items-center gap-2 text-sm">
                <Paperclip className="size-4 text-petrol" aria-hidden="true" />
                <span className="font-medium text-navy">{item.label}.</span>
                <a href={item.url} target="_blank" rel="noreferrer" className="text-petrol hover:underline">
                  {item.fileName}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-lg font-semibold text-navy">Paso a paso</h2>
        <ol className="flex flex-col gap-3 border-l border-line pl-4">
          {sanctionCase.history.map((step, index) => (
            <li key={`${step.status}-${index}`} className="relative text-sm">
              <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-petrol" aria-hidden="true" />
              <p className="font-medium text-navy">{SANCTION_STATUS_LABELS[step.status].label}</p>
              <p className="text-xs text-ink-soft">{formatDateTime(step.at)}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

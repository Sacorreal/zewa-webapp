"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AttachmentsField } from "@/components/shared/attachments-field";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { StatusPill } from "@/components/shared/status-pill";
import { TableCard } from "@/components/shared/table-card";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatMonthlyFee } from "@/domains/properties/content/property-labels";
import { CASE_ATTACHMENT_ACCEPT, caseAttachmentError } from "@/domains/sanction-cases/validations/sanction-case.schema";
import { sanctionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { itemEvidenceSteps, useIpaBatchMutations } from "../hooks/use-ipa-batches.hooks";
import type { IpaBatch, IpaBatchItem } from "../types/ipa-batch.types";

const COLUMNS = ["Unidad", "Propietario(s)", "Motivo", "Valor", "Prueba", ""] as const;

function AssessmentCell({ item }: { item: IpaBatchItem }) {
  const { assessment, process } = item;
  if (process) {
    return (
      <Link href={sanctionRoute(process.id)} className="text-petrol hover:underline">
        {process.code}
      </Link>
    );
  }
  if (!assessment) return "—";
  switch (assessment.kind) {
    case "ASSESSED":
      return (
        <div className="flex flex-col">
          <span className="font-medium text-navy tabular-nums">{formatMonthlyFee(assessment.amount)}</span>
          <span className="text-xs text-ink-soft">{assessment.equivalence}</span>
          {assessment.precedents.length > 0 && (
            <span className="text-xs text-ink-soft">Antecedentes: {assessment.precedents.join(", ")}</span>
          )}
        </div>
      );
    case "NON_PECUNIARY":
      return <StatusPill label="Sin multa en dinero" tone="danger" />;
    case "BLOCKED":
      return (
        <div className="flex flex-col gap-1">
          <StatusPill label="No se puede tasar" tone="danger" />
          {assessment.missing.map((reason) => (
            <span key={reason} className="text-xs text-destructive">
              {reason}
            </span>
          ))}
        </div>
      );
  }
}

/** Vista previa del listado: tasación por unidad, pruebas y quitar. */
export function IpaBatchTable({ batch }: { batch: IpaBatch }) {
  const draft = batch.status === "DRAFT";
  const { remove, removeEvidence } = useIpaBatchMutations(batch.id);
  const [removing, setRemoving] = useState<IpaBatchItem | null>(null);

  return (
    <>
      <TableCard columns={draft ? COLUMNS : COLUMNS.slice(0, 5)}>
        {batch.items.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="px-4 font-medium text-navy">{item.unitLocation}</TableCell>
            <TableCell className="px-4 text-ink-soft">{item.ownerNames.join(", ") || "—"}</TableCell>
            <TableCell className="max-w-64 px-4 text-sm whitespace-normal text-ink-soft">{item.reason}</TableCell>
            <TableCell className="px-4">
              <AssessmentCell item={item} />
            </TableCell>
            <TableCell className="min-w-52 px-4">
              {draft ? (
                <AttachmentsField
                  id={`evidence-${item.id}`}
                  label="Prueba (opcional)"
                  hint="PDF o foto, hasta 20 MB."
                  accept={CASE_ATTACHMENT_ACCEPT}
                  max={1}
                  value={
                    item.evidence?.status === "UPLOADED"
                      ? [{ id: item.id, fileName: item.evidence.fileName, sizeBytes: 0 }]
                      : []
                  }
                  onChange={() => undefined}
                  validate={caseAttachmentError}
                  stepsFor={(file) => itemEvidenceSteps(batch.id, item.id, file)}
                  onRemove={async () => {
                    await removeEvidence.mutateAsync(item.id);
                  }}
                />
              ) : (
                <span className="text-sm text-ink-soft">{item.evidence?.fileName ?? "—"}</span>
              )}
            </TableCell>
            {draft && (
              <TableCell className="px-4">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Quitar ${item.unitLocation}`}
                  onClick={() => setRemoving(item)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableCard>
      <ConfirmationDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="¿Quitar la unidad del listado?"
        description={removing ? `${removing.unitLocation} no tendrá proceso por esta asamblea.` : ""}
        confirmLabel="Quitar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing.id, { onSuccess: () => setRemoving(null) })}
      />
    </>
  );
}

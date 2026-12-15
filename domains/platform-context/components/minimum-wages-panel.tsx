"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime, formatPesos } from "@/lib/format";
import { MINIMUM_WAGES_PURPOSE } from "../content/platform-context.content";
import { useRemoveMinimumWage } from "../hooks/use-minimum-wages.hooks";
import type { MinimumWage } from "../types/minimum-wage.types";
import { MinimumWageDialog } from "./minimum-wage-dialog";

/** SMMLV por año del contexto global: lo usa el tasador con el año de la imposición. */
export function MinimumWagesPanel({ wages, currentYear }: { wages: MinimumWage[]; currentYear: number }) {
  const registered = new Set(wages.map(({ year }) => year));
  const missingCurrent = !registered.has(currentYear);
  const suggestedYear = missingCurrent ? currentYear : Math.max(currentYear, ...registered) + 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="type-small text-ink-soft">{MINIMUM_WAGES_PURPOSE}</p>
        <MinimumWageDialog suggestedYear={suggestedYear} />
      </div>
      {missingCurrent && (
        <p role="status" className="rounded-card border border-warning-soft bg-warning-soft px-4 py-3 text-sm text-warning-ink">
          Falta el SMMLV de {currentYear}: las multas expresadas en salarios mínimos no se pueden tasar este año hasta
          que lo registres.
        </p>
      )}
      {wages.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Año</TableHead>
              <TableHead>Salario mínimo mensual</TableHead>
              <TableHead>Actualizado</TableHead>
              <TableHead className="sr-only">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {wages.map((wage) => (
              <TableRow key={wage.year}>
                <TableCell className="font-medium">{wage.year}</TableCell>
                <TableCell>{formatPesos(wage.amount)}</TableCell>
                <TableCell className="text-ink-soft">{formatDateTime(wage.updatedAt)}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <MinimumWageDialog current={wage} suggestedYear={wage.year} />
                    <RemoveMinimumWageButton year={wage.year} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function RemoveMinimumWageButton({ year }: { year: number }) {
  const [open, setOpen] = useState(false);
  const remove = useRemoveMinimumWage(year);
  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label={`Eliminar el SMMLV de ${year}`} onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={`¿Eliminar el SMMLV de ${year}?`}
        description="Las multas ya fijadas conservan su valor, pero las nuevas expresadas en salarios mínimos no se podrán tasar ese año hasta que lo registres de nuevo."
        confirmLabel="Eliminar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}

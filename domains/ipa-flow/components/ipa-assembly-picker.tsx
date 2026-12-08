"use client";

import { useState } from "react";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { formatCalendarDate } from "@/lib/format";
import { useCreateIpaBatch } from "../hooks/use-ipa-batches.hooks";
import type { IpaAssembly } from "../types/ipa-batch.types";

const TYPE_LABELS: Record<IpaAssembly["type"], string> = {
  ORDINARY: "ordinaria",
  EXTRAORDINARY: "extraordinaria",
};

/** Paso 3.1: elegir la asamblea (cerrada) y confirmar el inicio del proceso. */
export function IpaAssemblyPicker({ assemblies }: { assemblies: IpaAssembly[] }) {
  const [assemblyId, setAssemblyId] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const create = useCreateIpaBatch();
  const selected = assemblies.find(({ id }) => id === assemblyId);

  if (assemblies.length === 0) {
    return (
      <p className="rounded-card bg-subtle px-4 py-3 text-sm text-ink-soft">
        No hay asambleas cerradas. Cierra el expediente de la asamblea (con su convocatoria, asistencia y acta) para
        iniciar procesos por incumplimiento de su participación.
      </p>
    );
  }

  return (
    <section className="flex max-w-xl flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <FormField id="ipa-assembly" label="Asamblea" hint="Solo aparecen las asambleas con su expediente cerrado.">
        <ChoiceSelect
          id="ipa-assembly"
          choices={assemblies.map((assembly) => ({
            value: assembly.id,
            label: `${assembly.code} · ${TYPE_LABELS[assembly.type]} del ${formatCalendarDate(assembly.heldOn)}`,
          }))}
          value={assemblyId}
          onChange={setAssemblyId}
          placeholder="Elige la asamblea"
        />
      </FormField>
      <Button className="w-fit" disabled={!selected} onClick={() => setConfirming(true)}>
        Continuar
      </Button>
      {selected && (
        <ConfirmationDialog
          open={confirming}
          onOpenChange={setConfirming}
          title="Iniciar proceso sancionatorio"
          description={`Va a iniciar un proceso sancionatorio de la asamblea del ${formatCalendarDate(selected.heldOn)}. Luego elegirá las unidades y revisará el valor de cada sanción antes de confirmar.`}
          confirmLabel="Iniciar"
          pending={create.isPending}
          onConfirm={() => create.mutate(selected.id)}
        />
      )}
    </section>
  );
}

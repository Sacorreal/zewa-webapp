"use client";

import { useState } from "react";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PropertyUnitSelect } from "@/domains/property-structure/components/property-unit-select";
import type { UnitSelection } from "@/domains/property-structure/types/structure.types";
import { useIpaBatchMutations } from "../hooks/use-ipa-batches.hooks";
import { ipaBatchItemSchema } from "../validations/ipa-batch.schema";

const DEFAULT_REASON = "No asistió a la asamblea ni otorgó poder para representarlo.";

/** Paso 3.2: agrega una unidad con su motivo. */
export function IpaItemForm({ batchId }: { batchId: string }) {
  const [unit, setUnit] = useState<UnitSelection | null>(null);
  const [reason, setReason] = useState(DEFAULT_REASON);
  const [errors, setErrors] = useState<{ propertyId?: string; reason?: string }>({});
  const { add } = useIpaBatchMutations(batchId);

  function submit() {
    const parsed = ipaBatchItemSchema.safeParse({ propertyId: unit?.propertyId, reason });
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({ propertyId: fields.propertyId?.[0], reason: fields.reason?.[0] });
      return;
    }
    setErrors({});
    add.mutate(parsed.data, { onSuccess: () => setUnit(null) });
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <h2 className="font-heading text-lg font-semibold text-navy">Agregar unidad</h2>
      <PropertyUnitSelect idPrefix="ipa-unit" value={unit} onChange={setUnit} error={errors.propertyId} />
      <FormField id="ipa-reason" label="Motivo" error={errors.reason}>
        <Textarea
          {...fieldA11y("ipa-reason", errors.reason)}
          rows={2}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
      <Button className="w-fit" onClick={submit} disabled={add.isPending}>
        {add.isPending ? "Agregando…" : "Agregar al listado"}
      </Button>
    </section>
  );
}

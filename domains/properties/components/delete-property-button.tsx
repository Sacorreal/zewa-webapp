"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { propertyLabel } from "../content/property-labels";
import { useDeleteProperty } from "../hooks/use-property-mutations.hooks";
import type { Property } from "../types/property.types";

/** Solo se puede eliminar un inmueble sin personas registradas (zewa-api lo valida). */
export function DeletePropertyButton({ property }: { property: Property }) {
  const [open, setOpen] = useState(false);
  const remove = useDeleteProperty(property);
  const hasOccupants = property.owners + property.lessees > 0;

  return (
    <>
      <Button
        variant="destructive"
        onClick={() => setOpen(true)}
        disabled={hasOccupants}
        title={hasOccupants ? "Retira primero a sus propietarios y arrendatarios." : undefined}
      >
        <Trash2 data-icon="inline-start" aria-hidden="true" />
        Eliminar
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title="Eliminar inmueble"
        description={`${propertyLabel(property)} se eliminará del conjunto. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        tone="destructive"
        pending={remove.isPending || remove.isSuccess}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}

"use client";

import { UserMinus } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { propertyLabel, RELATION_LABELS } from "@/domains/properties/content/property-labels";
import type { Occupant } from "@/domains/properties/types/property.types";
import { occupantName } from "../content/census-labels";
import { useRemoveOccupant } from "../hooks/use-occupant-mutations.hooks";

export function RemoveOccupantButton({ occupant }: { occupant: Occupant }) {
  const [open, setOpen] = useState(false);
  const remove = useRemoveOccupant(occupant);
  const relation = RELATION_LABELS[occupant.relation].singular.toLowerCase();

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label={`Retirar ${relation} ${occupantName(occupant)}`}
      >
        <UserMinus aria-hidden="true" />
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={`Retirar ${relation}`}
        description={`${occupantName(occupant)} dejará de figurar como ${relation} de ${propertyLabel(occupant.property)}.`}
        confirmLabel="Retirar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}

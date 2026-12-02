"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { useRemoveCatalogCapability } from "../hooks/use-authorization-catalog.hooks";
import type { CatalogCapability } from "../types/authorization-catalog.types";

/** Solo para capacidades personalizadas: sus vínculos con roles se eliminan con ella. */
export function RemoveCapabilityButton({ capability }: { capability: CatalogCapability }) {
  const [open, setOpen] = useState(false);
  const remove = useRemoveCatalogCapability(capability);
  const roles = capability.roles.length;

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label={`Eliminar la capacidad ${capability.name}`}
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={`Eliminar «${capability.name}»`}
        description={
          roles > 0
            ? `La capacidad se retirará de ${roles} ${roles === 1 ? "rol" : "roles"}. Esta acción no se puede deshacer.`
            : "Esta acción no se puede deshacer."
        }
        confirmLabel="Eliminar"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}

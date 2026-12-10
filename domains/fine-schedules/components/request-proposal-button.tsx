"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { useRequestFineProposal } from "../hooks/use-fine-schedules.hooks";

/** «Proponer tabla de tasación»: el agente lee los documentos del alcance en segundo plano. */
export function RequestProposalButton({
  assemblyId,
  running,
  label = "Proponer tabla de tasación",
  variant = "default",
}: {
  assemblyId: string | null;
  /** Ya hay una propuesta en curso para este alcance. */
  running: boolean;
  label?: string;
  variant?: "default" | "outline";
}) {
  const [confirming, setConfirming] = useState(false);
  const request = useRequestFineProposal();

  return (
    <>
      <Button variant={variant} disabled={running || request.isPending} onClick={() => setConfirming(true)}>
        <Sparkles data-icon="inline-start" aria-hidden="true" />
        {running ? "Propuesta en curso…" : label}
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Proponer tabla de tasación"
        description={
          assemblyId
            ? "El agente leerá el reglamento y el manual del conjunto y los documentos de esta asamblea, y propondrá la regla IPA con sus citas. La tabla vigente sigue aplicándose hasta que confirmes otra versión."
            : "El agente leerá el reglamento y el manual del conjunto y propondrá las reglas de IPA y de convivencia con sus citas, vacíos, ambigüedades y conflictos. La tabla vigente sigue aplicándose hasta que confirmes otra versión."
        }
        confirmLabel="Solicitar propuesta"
        pending={request.isPending}
        onConfirm={() => request.mutate(assemblyId, { onSettled: () => setConfirming(false) })}
      />
    </>
  );
}

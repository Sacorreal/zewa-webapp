"use client";

import Link from "next/link";
import { useState } from "react";
import { ReasonDialog } from "@/components/shared/reason-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { pscCaseEditRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { useVoidPscCase } from "../hooks/use-psc-cases.hooks";

/** Acciones del proceso en REGISTRO: editar el hecho o anularlo con motivo (CA-08). */
export function PscCaseActions({ processId, code }: { processId: string; code: string }) {
  const [voiding, setVoiding] = useState(false);
  const voidCase = useVoidPscCase(processId);
  return (
    <div className="flex flex-wrap gap-2">
      <Link href={pscCaseEditRoute(processId)} className={buttonVariants({ variant: "outline" })}>
        Editar el hecho
      </Link>
      <Button variant="destructive" onClick={() => setVoiding(true)}>
        Anular proceso
      </Button>
      <ReasonDialog
        open={voiding}
        onOpenChange={setVoiding}
        title={`Anular el proceso ${code}`}
        description="El proceso queda anulado y su número no se reutiliza. Esta acción no se puede deshacer."
        confirmLabel="Anular proceso"
        tone="destructive"
        pending={voidCase.isPending}
        error={voidCase.error?.message}
        onConfirm={(reason) => voidCase.mutate(reason, { onSuccess: () => setVoiding(false) })}
      />
    </div>
  );
}

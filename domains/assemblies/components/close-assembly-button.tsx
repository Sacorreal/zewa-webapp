"use client";

import { Lock } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { Button } from "@/components/ui/button";
import { useCloseAssembly } from "../hooks/use-assembly-mutations.hooks";
import type { AssemblyDetail } from "../types/assembly.types";

/** Sella el expediente. Solo se habilita en carga y con los documentos obligatorios. */
export function CloseAssemblyButton({ assembly }: { assembly: AssemblyDetail }) {
  const [open, setOpen] = useState(false);
  const close = useCloseAssembly(assembly.id);
  const ready = assembly.status === "IN_PROGRESS" && assembly.missingRequired.length === 0;
  const hasProxies = assembly.documents.some(
    ({ type, uploadStatus }) => type === "PROXY" && uploadStatus === "UPLOADED",
  );

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        disabled={!ready}
        title={ready ? undefined : "Carga los documentos obligatorios para cerrar el expediente."}
      >
        <Lock data-icon="inline-start" aria-hidden="true" />
        Cerrar expediente
      </Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={`¿Cerrar el expediente ${assembly.code}?`}
        description={[
          "Al cerrarlo, el expediente queda totalmente inmutable: no se podrán agregar documentos ni cambiar sus datos.",
          hasProxies ? "Los poderes se unificarán en un solo PDF que reemplaza a los archivos individuales." : "",
          "Las subidas sin terminar se descartan.",
        ]
          .filter(Boolean)
          .join(" ")}
        confirmLabel="Cerrar expediente"
        pending={close.isPending}
        onConfirm={() => close.mutate(undefined, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}

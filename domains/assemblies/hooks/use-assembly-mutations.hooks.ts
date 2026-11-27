"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { assemblyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { DOCUMENT_TYPE_RULES } from "../content/assembly-labels";
import { putFileToStorage } from "../services/assembly-upload.client";
import {
  cancelDocumentUpload,
  closeAssembly,
  confirmDocumentUpload,
  createAssembly,
  requestDocumentUpload,
  updateAssembly,
} from "../services/assemblies.actions";
import type { UploadableDocumentType } from "../types/assembly.types";
import type { AssemblyInput } from "../validations/assembly.schema";

export function useCreateAssembly() {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: AssemblyInput) => unwrapAction(createAssembly(input)),
    onSuccess: (created) => {
      toast.success(`Asamblea ${created.code} registrada. Ya puedes cargar sus documentos.`);
      router.push(assemblyRoute(created.id));
    },
    onError: notifyError,
  });
}

export function useUpdateAssembly(assemblyId: string) {
  return useMutation({
    mutationFn: (input: AssemblyInput) => unwrapAction(updateAssembly(assemblyId, input)),
    onSuccess: () => toast.success("Datos de la asamblea actualizados."),
    onError: notifyError,
  });
}

export function useCloseAssembly(assemblyId: string) {
  return useMutation({
    mutationFn: () => unwrapAction(closeAssembly(assemblyId)),
    onSuccess: (closed) => toast.success(`Expediente ${closed.code} cerrado.`),
    onError: notifyError,
  });
}

export function useCancelUpload(assemblyId: string) {
  return useMutation({
    mutationFn: (documentId: string) => unwrapAction(cancelDocumentUpload(assemblyId, documentId)),
    onSuccess: () => toast.success("Subida cancelada."),
    onError: notifyError,
  });
}

export interface DocumentUploadInput {
  type: UploadableDocumentType;
  file: File;
  /** Solo para anexos. */
  name?: string;
}

/**
 * Pide la URL de subida, envía el archivo al storage con progreso y confirma.
 * Si el envío falla, libera la reserva para que el tipo vuelva a estar disponible.
 */
export function useDocumentUpload(assemblyId: string) {
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: async ({ type, file, name }: DocumentUploadInput) => {
      setProgress(0);
      const target = await unwrapAction(
        requestDocumentUpload(assemblyId, {
          type,
          fileName: file.name,
          contentType: file.type,
          sizeBytes: file.size,
          name: DOCUMENT_TYPE_RULES[type].requiresName ? name : undefined,
        }),
      );
      try {
        await putFileToStorage(target, file, setProgress);
      } catch (error) {
        await cancelDocumentUpload(assemblyId, target.documentId);
        throw error;
      }
      return unwrapAction(confirmDocumentUpload(assemblyId, target.documentId));
    },
    onSuccess: () => toast.success("Documento agregado al expediente."),
    onError: notifyError,
  });

  return { ...mutation, progress };
}

"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { assemblyRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import type { ActionResult } from "@/lib/actions/action-result";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { DOCUMENT_TYPE_RULES } from "../content/assembly-labels";
import { putFileToStorage } from "../services/assembly-upload.client";
import {
  cancelDocumentUpload,
  cancelProxyUpload,
  closeAssembly,
  confirmDocumentUpload,
  confirmProxyUpload,
  createAssembly,
  requestDocumentUpload,
  requestProxyUpload,
  updateAssembly,
} from "../services/assemblies.actions";
import type { AssemblyDetail, UploadableDocumentType, UploadTarget } from "../types/assembly.types";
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

type CancelUpload = (assemblyId: string, uploadId: string) => Promise<ActionResult<null>>;

/** Funciones del puente BFF de una colección del expediente (documentos o poderes). */
interface UploadActions<Input> {
  request: (assemblyId: string, input: Input) => Promise<ActionResult<UploadTarget>>;
  confirm: (assemblyId: string, uploadId: string) => Promise<ActionResult<AssemblyDetail>>;
  cancel: CancelUpload;
}

function useCancelUpload(assemblyId: string, cancel: CancelUpload) {
  return useMutation({
    mutationFn: (uploadId: string) => unwrapAction(cancel(assemblyId, uploadId)),
    onSuccess: () => toast.success("Subida cancelada."),
    onError: notifyError,
  });
}

export const useCancelDocumentUpload = (assemblyId: string) => useCancelUpload(assemblyId, cancelDocumentUpload);
export const useCancelProxyUpload = (assemblyId: string) => useCancelUpload(assemblyId, cancelProxyUpload);

/**
 * Pide la URL de subida, envía el archivo al storage con progreso y confirma.
 * Si el envío falla, libera la reserva para que se pueda volver a intentar.
 */
function useDirectUpload<Input>(
  assemblyId: string,
  actions: UploadActions<Input>,
  successMessage: string,
) {
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: async ({ file, input }: { file: File; input: Input }) => {
      setProgress(0);
      const target = await unwrapAction(actions.request(assemblyId, input));
      try {
        await putFileToStorage(target, file, setProgress);
      } catch (error) {
        await actions.cancel(assemblyId, target.id);
        throw error;
      }
      return unwrapAction(actions.confirm(assemblyId, target.id));
    },
    onSuccess: () => toast.success(successMessage),
    onError: notifyError,
  });

  return { ...mutation, progress };
}

const declaredFile = (file: File) => ({ fileName: file.name, contentType: file.type, sizeBytes: file.size });

export interface DocumentUploadInput {
  type: UploadableDocumentType;
  file: File;
  /** Solo para anexos. */
  name?: string;
}

const DOCUMENT_ACTIONS: UploadActions<unknown> = {
  request: requestDocumentUpload,
  confirm: confirmDocumentUpload,
  cancel: cancelDocumentUpload,
};

export function useDocumentUpload(assemblyId: string) {
  const upload = useDirectUpload(assemblyId, DOCUMENT_ACTIONS, "Documento agregado al expediente.");
  return {
    ...upload,
    mutate: ({ type, file, name }: DocumentUploadInput, options?: { onSuccess?: () => void }) =>
      upload.mutate(
        {
          file,
          input: {
            type,
            ...declaredFile(file),
            name: DOCUMENT_TYPE_RULES[type].requiresName ? name : undefined,
          },
        },
        options,
      ),
  };
}

export interface ProxyUploadInput {
  propertyId: string;
  file: File;
}

const PROXY_ACTIONS: UploadActions<unknown> = {
  request: requestProxyUpload,
  confirm: confirmProxyUpload,
  cancel: cancelProxyUpload,
};

export function useProxyUpload(assemblyId: string) {
  const upload = useDirectUpload(assemblyId, PROXY_ACTIONS, "Poder registrado.");
  return {
    ...upload,
    mutate: ({ propertyId, file }: ProxyUploadInput, options?: { onSuccess?: () => void }) =>
      upload.mutate({ file, input: { propertyId, ...declaredFile(file) } }, options),
  };
}

"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { toFormData } from "@/lib/forms/form-data";
import type {
  AddDocumentAction,
  ContextDocument,
  RemoveDocumentAction,
  UpdateDocumentAction,
} from "../types/tenant-document.types";
import type { AddDocumentInput, EditDocumentInput } from "../validations/tenant-document.schema";

export function useAddDocument(action: AddDocumentAction) {
  return useMutation({
    mutationFn: (input: AddDocumentInput) => unwrapAction(action(toFormData(input))),
    onSuccess: ({ name }) => toast.success(`Documento «${name}» agregado.`),
    onError: notifyError,
  });
}

export function useUpdateDocument(action: UpdateDocumentAction, documentId: string) {
  return useMutation({
    mutationFn: (input: EditDocumentInput) =>
      unwrapAction(action(documentId, toFormData(input))),
    onSuccess: ({ name }) => toast.success(`Documento «${name}» actualizado.`),
    onError: notifyError,
  });
}

export function useRemoveDocument(action: RemoveDocumentAction) {
  return useMutation({
    mutationFn: (document: ContextDocument) => unwrapAction(action(document.id)),
    onSuccess: (_, { name }) => toast.success(`Documento «${name}» eliminado.`),
    onError: notifyError,
  });
}

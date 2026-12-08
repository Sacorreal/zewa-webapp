"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { declaredFile } from "@/lib/uploads/direct-upload.client";
import type { DirectUploadSteps } from "@/lib/uploads/use-direct-upload.hooks";
import {
  cancelPublicAttachment,
  confirmPublicAttachment,
  type PublicFormRoute,
  requestPublicAttachment,
  submitPublicStatement,
} from "../services/public-case.actions";
import type { UploadTarget } from "../types/sanction-case.types";
import type { StatementInput } from "../validations/sanction-case.schema";

export const publicAttachmentSteps = (
  token: string,
  form: PublicFormRoute,
  file: File,
): DirectUploadSteps<UploadTarget> => ({
  request: () => requestPublicAttachment(token, form, declaredFile(file)),
  confirm: ({ id }) => confirmPublicAttachment(token, form, id),
  cancel: ({ id }) => cancelPublicAttachment(token, form, id),
});

/** Envía el escrito; al terminar la página muestra la constancia. */
export function useSubmitStatement(token: string, form: PublicFormRoute) {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: StatementInput) => unwrapAction(submitPublicStatement(token, form, input)),
    onSuccess: () => router.refresh(),
  });
}

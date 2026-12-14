"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { toFormData } from "@/lib/forms/form-data";
import {
  changeMyPassword,
  removeMySignature,
  updateMyContact,
  uploadMySignature,
} from "../services/member-profile.actions";
import type { ChangePasswordRequest, MemberContactInput } from "../validations/member-profile.schema";

export function useUpdateMyContact() {
  return useMutation({
    mutationFn: (input: MemberContactInput) => unwrapAction(updateMyContact(input)),
    onSuccess: () => toast.success("Teléfono actualizado."),
    onError: notifyError,
  });
}

/** Sin `onError` global: el formulario muestra el error junto a los campos. */
export function useChangeMyPassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordRequest) => unwrapAction(changeMyPassword(input)),
    onSuccess: () => toast.success("Contraseña actualizada. Cerramos tus sesiones en otros dispositivos."),
  });
}

export function useUploadMySignature() {
  return useMutation({
    mutationFn: (file: File) => unwrapAction(uploadMySignature(toFormData({ file }))),
    onSuccess: () => toast.success("Firma guardada."),
    onError: notifyError,
  });
}

export function useRemoveMySignature() {
  return useMutation({
    mutationFn: () => unwrapAction(removeMySignature()),
    onSuccess: () => toast.success("Firma eliminada."),
    onError: notifyError,
  });
}

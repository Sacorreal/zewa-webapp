"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { councilSessionRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { declaredFile } from "@/lib/uploads/direct-upload.client";
import { useDirectUpload } from "@/lib/uploads/use-direct-upload.hooks";
import type { ReasonInput } from "@/lib/validation/reason";
import { RESPONSE_LABELS, SIGNER_ANSWER_LABELS } from "../content/council-session-labels";
import { answerMinutesSignature } from "../services/council-minutes-signature.actions";
import {
  answerMyInvitation,
  answerMySignature,
  cancelCouncilSession,
  cancelMinutesUpload,
  confirmMinutesUpload,
  createCouncilSession,
  requestMinutesUpload,
  requestSignatures,
  resendSessionInvitation,
  resendSignatureRequest,
} from "../services/council-sessions.actions";
import { answerSessionInvitation } from "../services/council-session-invitation.actions";
import type {
  AttendanceAnswerInput,
  CouncilSessionFormInput,
  PublicSignatureAnswerInput,
  SessionInvitationAnswerInput,
  SignatureAnswerInput,
  SignatureRequestInput,
} from "../validations/council-session.schema";

export function useCreateCouncilSession() {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: CouncilSessionFormInput) => unwrapAction(createCouncilSession(input)),
    onSuccess: ({ id }, input) => {
      toast.success(
        input.convene
          ? "Sesión creada. La convocatoria se está enviando a los miembros del consejo."
          : "Sesión creada. Queda en espera del acta.",
      );
      router.push(councilSessionRoute(id));
    },
    onError: notifyError,
  });
}

export function useCancelCouncilSession(sessionId: string) {
  return useMutation({
    mutationFn: (input: ReasonInput) => unwrapAction(cancelCouncilSession(sessionId, input)),
    onSuccess: () => toast.success("Sesión cancelada. Avisamos a los convocados."),
    onError: notifyError,
  });
}

export function useResendSessionInvitation(sessionId: string) {
  return useMutation({
    mutationFn: (inviteeId: string) => unwrapAction(resendSessionInvitation(sessionId, inviteeId)),
    onSuccess: () => toast.success("Convocatoria reenviada. El enlace anterior dejó de funcionar."),
    onError: notifyError,
  });
}

export function useAnswerMyInvitation(sessionId: string) {
  return useMutation({
    mutationFn: (input: AttendanceAnswerInput) => unwrapAction(answerMyInvitation(sessionId, input)),
    onSuccess: ({ response }) => toast.success(`Respuesta registrada: ${RESPONSE_LABELS[response].label}.`),
    onError: notifyError,
  });
}

/** Respuesta desde el enlace del correo (página pública). */
export function useAnswerSessionInvitation() {
  return useMutation({
    mutationFn: (input: SessionInvitationAnswerInput) => unwrapAction(answerSessionInvitation(input)),
  });
}

/** Sube el PDF del acta directo al storage y lo confirma (carga o reemplazo). */
export function useMinutesUpload(sessionId: string) {
  const upload = useDirectUpload();
  return {
    ...upload,
    mutate: (file: File, options?: { onSuccess?: () => void }) =>
      upload.mutate(
        {
          file,
          steps: {
            request: () => requestMinutesUpload(sessionId, declaredFile(file)),
            confirm: () => confirmMinutesUpload(sessionId),
            cancel: () => cancelMinutesUpload(sessionId),
          },
        },
        options,
      ),
  };
}

export function useRequestSignatures(sessionId: string) {
  return useMutation({
    mutationFn: (input: SignatureRequestInput) => unwrapAction(requestSignatures(sessionId, input)),
    onSuccess: () => toast.success("Acta enviada a firma. Los firmantes recibirán el acta y su enlace por correo."),
    onError: notifyError,
  });
}

export function useResendSignatureRequest(sessionId: string) {
  return useMutation({
    mutationFn: (signerId: string) => unwrapAction(resendSignatureRequest(sessionId, signerId)),
    onSuccess: () => toast.success("Solicitud de firma reenviada. El enlace anterior dejó de funcionar."),
    onError: notifyError,
  });
}

export function useAnswerMySignature(sessionId: string) {
  return useMutation({
    mutationFn: (input: SignatureAnswerInput) => unwrapAction(answerMySignature(sessionId, input)),
    onSuccess: ({ answer }) => toast.success(`Respuesta registrada: ${SIGNER_ANSWER_LABELS[answer].label}.`),
    onError: notifyError,
  });
}

/** Respuesta desde el enlace del correo (página pública). */
export function useAnswerMinutesSignature() {
  return useMutation({
    mutationFn: (input: PublicSignatureAnswerInput) => unwrapAction(answerMinutesSignature(input)),
  });
}


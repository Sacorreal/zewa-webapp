"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { COUNCIL_ROLE_LABELS } from "../content/council-labels";
import {
  appointCouncilMember,
  changeCouncilRole,
  getCouncilCandidates,
  removeCouncilMember,
  resendCouncilInvitation,
  sendCouncilActivation,
  sendPendingCouncilActivations,
  updateCouncilSettings,
} from "../services/council.actions";
import type { CouncilMember } from "../types/council.types";
import type {
  AppointCouncilMemberInput,
  ChangeCouncilRoleInput,
  CouncilSettingsInput,
} from "../validations/council.schema";

const ACCEPTANCE_SENT = "Le enviamos un correo para que acepte el nombramiento.";

/** Propietarios del inmueble elegido; sin inmueble no consulta. */
export function useCouncilCandidates(propertyId: string | null) {
  return useQuery({
    queryKey: ["council-candidates", propertyId],
    queryFn: () => unwrapAction(getCouncilCandidates(propertyId!)),
    enabled: Boolean(propertyId),
  });
}

export function useAppointCouncilMember() {
  return useMutation({
    mutationFn: (input: AppointCouncilMemberInput) => unwrapAction(appointCouncilMember(input)),
    onSuccess: (member) =>
      toast.success(
        `${member.memberName} quedó nombrado como ${COUNCIL_ROLE_LABELS[member.role].toLowerCase()}. ${ACCEPTANCE_SENT}`,
      ),
    onError: notifyError,
  });
}

export function useChangeCouncilRole(member: CouncilMember) {
  return useMutation({
    mutationFn: (input: ChangeCouncilRoleInput) => unwrapAction(changeCouncilRole(member.id, input)),
    onSuccess: (saved) =>
      toast.success(
        `El rol de ${saved.memberName} cambió a ${COUNCIL_ROLE_LABELS[saved.role].toLowerCase()}. ${ACCEPTANCE_SENT}`,
      ),
    onError: notifyError,
  });
}

export function useResendCouncilInvitation(member: CouncilMember) {
  return useMutation({
    mutationFn: () => unwrapAction(resendCouncilInvitation(member.id)),
    onSuccess: () => toast.success(`Reenviamos el enlace de aceptación a ${member.memberEmail}.`),
    onError: notifyError,
  });
}

export function useSendCouncilActivation(member: CouncilMember) {
  return useMutation({
    mutationFn: () => unwrapAction(sendCouncilActivation(member.id)),
    onSuccess: () => toast.success(`Enviamos a ${member.memberEmail} el enlace para activar su cuenta.`),
    onError: notifyError,
  });
}

export function useSendPendingCouncilActivations() {
  return useMutation({
    mutationFn: () => unwrapAction(sendPendingCouncilActivations()),
    onSuccess: ({ sent }) =>
      toast.success(
        sent === 0
          ? "Todos los miembros en firme ya tienen su cuenta activa."
          : `Enviamos ${sent} ${sent === 1 ? "enlace" : "enlaces"} de activación.`,
      ),
    onError: notifyError,
  });
}

export function useRemoveCouncilMember(member: CouncilMember) {
  return useMutation({
    mutationFn: () => unwrapAction(removeCouncilMember(member.id)),
    onSuccess: () => toast.success(`${member.memberName} fue retirado del consejo.`),
    onError: notifyError,
  });
}

export function useUpdateCouncilSettings() {
  return useMutation({
    mutationFn: (input: CouncilSettingsInput) => unwrapAction(updateCouncilSettings(input)),
    onSuccess: ({ notificationEmail }) =>
      toast.success(
        notificationEmail
          ? `Guardamos el correo del consejo. Enviamos una confirmación a ${notificationEmail}.`
          : "Quitamos el correo del consejo.",
      ),
    onError: notifyError,
  });
}

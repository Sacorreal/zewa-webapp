"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { toFormData } from "@/lib/forms/form-data";
import { memberName, MEMBERSHIP_TRANSITIONS } from "../content/members-labels";
import {
  assignRole,
  changeMembershipStatus,
  linkMember,
  revokeRoleAssignment,
  updateRoleAssignment,
} from "../services/members.actions";
import {
  createProxyAuthorization,
  getPropertyOwners,
  revokeProxyAuthorization,
  searchAttorneyCandidates,
} from "../services/proxy-authorizations.actions";
import type { MemberDetail, RoleAssignment } from "../types/members.types";
import type {
  AssignRoleInput,
  LinkMemberInput,
  MembershipStatusInput,
  ProxyAuthorizationInput,
  ReasonInput,
  UpdateAssignmentInput,
} from "../validations/members.schema";

/** El formulario ya validó con zod; la acción vuelve a validar el `FormData`. */
const asFormData = (values: object) =>
  toFormData(values as Record<string, string | File | undefined>);

export function useLinkMember() {
  return useMutation({
    mutationFn: (values: LinkMemberInput) => unwrapAction(linkMember(asFormData(values))),
    onSuccess: (member) =>
      toast.success(`${memberName(member)} quedó vinculado como ${roleLabel(member.roles[0] ?? "").toLowerCase()}.`),
    onError: notifyError,
  });
}

export function useAssignRole(member: MemberDetail) {
  return useMutation({
    mutationFn: (values: AssignRoleInput) => unwrapAction(assignRole(member.id, asFormData(values))),
    onSuccess: (_, values) => toast.success(`Asignamos el rol ${roleLabel(values.role).toLowerCase()} a ${memberName(member)}.`),
    onError: notifyError,
  });
}

export function useUpdateRoleAssignment(assignment: RoleAssignment) {
  return useMutation({
    mutationFn: (values: UpdateAssignmentInput) =>
      unwrapAction(updateRoleAssignment(assignment.id, assignment.role, asFormData(values))),
    onSuccess: () => toast.success(`Actualizamos el rol ${roleLabel(assignment.role).toLowerCase()}.`),
    onError: notifyError,
  });
}

export function useRevokeRoleAssignment(assignment: RoleAssignment) {
  return useMutation({
    mutationFn: (values: ReasonInput) => unwrapAction(revokeRoleAssignment(assignment.id, values)),
    onSuccess: () => toast.success(`Revocamos el rol ${roleLabel(assignment.role).toLowerCase()}.`),
    onError: notifyError,
  });
}

export function useChangeMembershipStatus(member: MemberDetail) {
  return useMutation({
    mutationFn: (values: MembershipStatusInput) => unwrapAction(changeMembershipStatus(member.id, values)),
    onSuccess: (_, { status }) =>
      toast.success(`${MEMBERSHIP_TRANSITIONS[status].action}: listo para ${memberName(member)}.`),
    onError: notifyError,
  });
}

export function usePropertyOwners(propertyId: string | null) {
  return useQuery({
    queryKey: ["property-owners", propertyId],
    queryFn: () => unwrapAction(getPropertyOwners(propertyId!)),
    enabled: Boolean(propertyId),
  });
}

export function useAttorneyCandidates(search: string) {
  return useQuery({
    queryKey: ["attorney-candidates", search],
    queryFn: () => unwrapAction(searchAttorneyCandidates(search)),
  });
}

export function useCreateProxyAuthorization() {
  return useMutation({
    mutationFn: (values: ProxyAuthorizationInput) => unwrapAction(createProxyAuthorization(asFormData(values))),
    onSuccess: (authorization) =>
      toast.success(`Registramos el poder de ${authorization.owner.name} a ${authorization.attorney.name}.`),
    onError: notifyError,
  });
}

export function useRevokeProxyAuthorization(id: string) {
  return useMutation({
    mutationFn: (values: ReasonInput) => unwrapAction(revokeProxyAuthorization(id, values)),
    onSuccess: () => toast.success("Revocamos la autorización."),
    onError: notifyError,
  });
}

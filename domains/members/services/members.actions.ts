"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import type { Paginated } from "@/lib/api/paginated";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type { MemberDetail, MemberSummary } from "../types/members.types";
import {
  assignmentIdSchema,
  assignRoleSchema,
  linkMemberSchema,
  type MemberListQuery,
  membershipIdSchema,
  type MembershipStatusInput,
  membershipStatusSchema,
  type ReasonInput,
  reasonSchema,
  updateAssignmentSchema,
} from "../validations/members.schema";
import {
  assignRoleBody,
  formValues,
  linkMemberBody,
  updateAssignmentBody,
} from "./members-form-data";

const MEMBERS_PATH = "/tenant/members";
const ASSIGNMENTS_PATH = "/tenant/role-assignments";

/** Mutación del conjunto que devuelve la ficha actualizada de la persona. */
function memberMutation(send: () => Promise<MemberDetail>): Promise<ActionResult<MemberDetail>> {
  return runAction(async () => {
    const member = await send();
    refreshTenantViews();
    return member;
  });
}

const sendMember = (
  method: "post" | "patch",
  path: string,
  body: FormData | object,
): Promise<MemberDetail> =>
  tenantCall((config) => zewaApi[method]<MemberDetail>(path, body, config).then(({ data }) => data));

export async function listMembers({ roles, ...query }: MemberListQuery): Promise<Paginated<MemberSummary>> {
  return tenantCall((config) =>
    zewaApi
      .get<Paginated<MemberSummary>>(MEMBERS_PATH, {
        ...config,
        params: { ...query, roles: roles?.length ? roles.join(",") : undefined },
      })
      .then(({ data }) => data),
  );
}

export async function getMember(id: string): Promise<MemberDetail | null> {
  if (!membershipIdSchema.safeParse(id).success) return null;
  return orNotFound(() =>
    tenantCall((config) => zewaApi.get<MemberDetail>(`${MEMBERS_PATH}/${id}`, config).then(({ data }) => data)),
  );
}

export async function linkMember(formData: FormData): Promise<ActionResult<MemberDetail>> {
  return memberMutation(() =>
    sendMember("post", MEMBERS_PATH, linkMemberBody(parseInput(linkMemberSchema, formValues(formData)))),
  );
}

export async function assignRole(membershipId: string, formData: FormData): Promise<ActionResult<MemberDetail>> {
  return memberMutation(() => {
    const id = parseInput(membershipIdSchema, membershipId);
    const body = assignRoleBody(parseInput(assignRoleSchema, formValues(formData)));
    return sendMember("post", `${MEMBERS_PATH}/${id}/roles`, body);
  });
}

export async function updateRoleAssignment(
  assignmentId: string,
  role: string,
  formData: FormData,
): Promise<ActionResult<MemberDetail>> {
  return memberMutation(() => {
    const id = parseInput(assignmentIdSchema, assignmentId);
    const input = parseInput(updateAssignmentSchema, { ...formValues(formData), role });
    return sendMember("patch", `${ASSIGNMENTS_PATH}/${id}`, updateAssignmentBody(input));
  });
}

export async function revokeRoleAssignment(
  assignmentId: string,
  values: ReasonInput,
): Promise<ActionResult<MemberDetail>> {
  return memberMutation(() => {
    const id = parseInput(assignmentIdSchema, assignmentId);
    return sendMember("post", `${ASSIGNMENTS_PATH}/${id}/revoke`, parseInput(reasonSchema, values));
  });
}

export async function changeMembershipStatus(
  membershipId: string,
  values: MembershipStatusInput,
): Promise<ActionResult<MemberDetail>> {
  return memberMutation(() => {
    const id = parseInput(membershipIdSchema, membershipId);
    return sendMember("patch", `${MEMBERS_PATH}/${id}/status`, parseInput(membershipStatusSchema, values));
  });
}

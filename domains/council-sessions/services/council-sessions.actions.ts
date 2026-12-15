"use server";

import type { AxiosRequestConfig } from "axios";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import { refreshTenantViews, tenantCall } from "@/lib/auth/tenant-call.server";
import type {
  ConvocationRecipient,
  CouncilMinutesNumbering,
  CouncilSessionDetail,
  CouncilSessionList,
  InvitationAnswerResult,
  MinutesUploadResult,
  SignatureAnswerResult,
  SignatureCandidate,
} from "../types/council-sessions.types";
import {
  attendanceAnswerSchema,
  councilSessionBody,
  councilSessionFormSchema,
  councilSessionIdSchema,
  type CouncilSessionListQuery,
  minutesFileSchema,
  signatureAnswerSchema,
  signatureRequestSchema,
} from "../validations/council-session.schema";
import { councilMinutesNumberingRequestSchema } from "../validations/council-sessions.schema";
import type { DirectUploadTarget } from "@/lib/uploads/direct-upload.client";
import { reasonSchema } from "@/lib/validation/reason";

/** Puente BFF de las sesiones del Consejo. */

const SESSIONS_PATH = "/tenant/council-sessions";
const NUMBERING_PATH = `${SESSIONS_PATH}/numbering`;

const sessionPath = (id: string) => `${SESSIONS_PATH}/${parseInput(councilSessionIdSchema, id)}`;

/** Mutación que refresca las vistas del conjunto al terminar. */
function mutate<T>(send: (config: AxiosRequestConfig) => Promise<{ data: T }>): Promise<ActionResult<T>> {
  return runAction(async () => {
    const { data } = await tenantCall(send);
    refreshTenantViews();
    return data;
  });
}

// ── Lecturas (Server Components) ──

export async function getCouncilMinutesNumbering(): Promise<CouncilMinutesNumbering> {
  return tenantCall((config) =>
    zewaApi.get<CouncilMinutesNumbering>(NUMBERING_PATH, config).then(({ data }) => data),
  );
}

export async function listCouncilSessions(query: CouncilSessionListQuery): Promise<CouncilSessionList> {
  return tenantCall((config) =>
    zewaApi.get<CouncilSessionList>(SESSIONS_PATH, { ...config, params: query }).then(({ data }) => data),
  );
}

/** `null` si la sesión no existe en el conjunto (la página muestra 404). */
export async function getCouncilSession(id: string): Promise<CouncilSessionDetail | null> {
  if (!councilSessionIdSchema.safeParse(id).success) return null;
  return orNotFound(() =>
    tenantCall((config) => zewaApi.get<CouncilSessionDetail>(sessionPath(id), config).then(({ data }) => data)),
  );
}

/** Miembros activos del consejo: a quienes se enviaría la convocatoria. */
export async function getConvocationRecipients(): Promise<ConvocationRecipient[]> {
  return tenantCall((config) =>
    zewaApi
      .get<ConvocationRecipient[]>(`${SESSIONS_PATH}/convocation-recipients`, config)
      .then(({ data }) => data),
  );
}

/** Miembros activos que se pueden incluir entre los firmantes del acta. */
export async function getSignatureCandidates(id: string): Promise<SignatureCandidate[]> {
  return tenantCall((config) =>
    zewaApi.get<SignatureCandidate[]>(`${sessionPath(id)}/signature-candidates`, config).then(({ data }) => data),
  );
}

// ── Mutaciones ──

export async function configureCouncilMinutesNumbering(
  input: unknown,
): Promise<ActionResult<CouncilMinutesNumbering>> {
  return mutate((config) =>
    zewaApi.put<CouncilMinutesNumbering>(
      NUMBERING_PATH,
      parseInput(councilMinutesNumberingRequestSchema, input),
      config,
    ),
  );
}

export async function createCouncilSession(input: unknown): Promise<ActionResult<{ id: string }>> {
  return mutate((config) =>
    zewaApi.post<{ id: string }>(
      SESSIONS_PATH,
      councilSessionBody(parseInput(councilSessionFormSchema, input)),
      config,
    ),
  );
}

export async function cancelCouncilSession(id: string, input: unknown): Promise<ActionResult<null>> {
  return mutate(async (config) => {
    await zewaApi.post(`${sessionPath(id)}/cancel`, parseInput(reasonSchema, input), config);
    return { data: null };
  });
}

export async function resendSessionInvitation(id: string, inviteeId: string): Promise<ActionResult<null>> {
  return mutate(async (config) => {
    const invitee = parseInput(councilSessionIdSchema, inviteeId);
    await zewaApi.post(`${sessionPath(id)}/invitees/${invitee}/resend`, {}, config);
    return { data: null };
  });
}

/** El consejero responde su propia convocatoria. */
export async function answerMyInvitation(id: string, input: unknown): Promise<ActionResult<InvitationAnswerResult>> {
  return mutate((config) =>
    zewaApi.post<InvitationAnswerResult>(
      `${sessionPath(id)}/my-response`,
      parseInput(attendanceAnswerSchema, input),
      config,
    ),
  );
}

// ── Acta (subida directa: reservar → PUT del navegador → confirmar) ──

export async function requestMinutesUpload(id: string, input: unknown): Promise<ActionResult<DirectUploadTarget>> {
  return runAction(() =>
    tenantCall((config) =>
      zewaApi
        .post<DirectUploadTarget>(`${sessionPath(id)}/minutes`, parseInput(minutesFileSchema, input), config)
        .then(({ data }) => data),
    ),
  );
}

/** Verifica el PDF y lo incorpora; la primera vez asigna el número del acta. */
export async function confirmMinutesUpload(id: string): Promise<ActionResult<MinutesUploadResult>> {
  return mutate((config) => zewaApi.post<MinutesUploadResult>(`${sessionPath(id)}/minutes/confirm`, {}, config));
}

export async function cancelMinutesUpload(id: string): Promise<ActionResult<null>> {
  return runAction(async () => {
    await tenantCall((config) => zewaApi.delete(`${sessionPath(id)}/minutes/upload`, config));
    return null;
  });
}

// ── Firmas del acta ──

export async function requestSignatures(id: string, input: unknown): Promise<ActionResult<null>> {
  return mutate(async (config) => {
    await zewaApi.post(`${sessionPath(id)}/signature-requests`, parseInput(signatureRequestSchema, input), config);
    return { data: null };
  });
}

export async function resendSignatureRequest(id: string, signerId: string): Promise<ActionResult<null>> {
  return mutate(async (config) => {
    const signer = parseInput(councilSessionIdSchema, signerId);
    await zewaApi.post(`${sessionPath(id)}/signers/${signer}/resend`, {}, config);
    return { data: null };
  });
}

/** El consejero firmante responde desde su sesión (zewa-api guarda IP y navegador como evidencia). */
export async function answerMySignature(id: string, input: unknown): Promise<ActionResult<SignatureAnswerResult>> {
  return mutate((config) =>
    zewaApi.post<SignatureAnswerResult>(
      `${sessionPath(id)}/my-signature`,
      parseInput(signatureAnswerSchema, input),
      config,
    ),
  );
}


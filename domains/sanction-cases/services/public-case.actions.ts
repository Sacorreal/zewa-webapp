"use server";

import { z } from "zod";
import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { forwardedClientHeaders } from "@/lib/api/forwarded-headers.server";
import { orNotFound } from "@/lib/api/or-not-found";
import { zewaApi } from "@/lib/api/zewa-api.server";
import type { PublicCase, UploadTarget } from "../types/sanction-case.types";
import { declaredFileSchema, statementSchema } from "../validations/sanction-case.schema";

/**
 * Puente BFF del expediente público (propietario y apoderados, sin sesión).
 * El token firmado del enlace del correo es la credencial; zewa-api lo valida.
 */

export type PublicFormRoute = "defense" | "appeal";

const tokenSchema = z.string().regex(/^[\w.-]{16,256}$/);
const formSchema = z.enum(["defense", "appeal"]);
const casePath = (token: string) => `/public/sanction-cases/${parseInput(tokenSchema, token)}`;
const formPath = (token: string, form: PublicFormRoute) => `${casePath(token)}/${parseInput(formSchema, form)}`;
const attachmentPath = (token: string, form: PublicFormRoute, id: string) =>
  `${formPath(token, form)}/attachments/${parseInput(z.uuid(), id)}`;

const publicConfig = async () => ({ headers: await forwardedClientHeaders() });

/** `null` si el enlace no es válido (la página lo explica). */
export async function getPublicCase(token: string): Promise<PublicCase | null> {
  if (!tokenSchema.safeParse(token).success) return null;
  return orNotFound(
    async () => (await zewaApi.get<PublicCase>(casePath(token), await publicConfig())).data,
    [400, 401, 403, 404],
  );
}

export async function requestPublicAttachment(
  token: string,
  form: PublicFormRoute,
  input: unknown,
): Promise<ActionResult<UploadTarget>> {
  return runAction(async () => {
    const body = parseInput(declaredFileSchema, input);
    return (await zewaApi.post<UploadTarget>(`${formPath(token, form)}/attachments`, body, await publicConfig())).data;
  });
}

export async function confirmPublicAttachment(token: string, form: PublicFormRoute, id: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    await zewaApi.post(`${attachmentPath(token, form, id)}/confirm`, {}, await publicConfig());
  });
}

export async function cancelPublicAttachment(token: string, form: PublicFormRoute, id: string): Promise<ActionResult<void>> {
  return runAction(async () => {
    await zewaApi.delete(attachmentPath(token, form, id), await publicConfig());
  });
}

export async function submitPublicStatement(
  token: string,
  form: PublicFormRoute,
  input: unknown,
): Promise<ActionResult<void>> {
  return runAction(async () => {
    await zewaApi.post(formPath(token, form), parseInput(statementSchema, input), await publicConfig());
  });
}

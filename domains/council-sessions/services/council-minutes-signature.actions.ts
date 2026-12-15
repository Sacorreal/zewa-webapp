"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { validateEmailLinkToken } from "@/lib/api/email-link-token.server";
import type { EmailLinkValidation } from "@/lib/api/email-link-validation";
import { postPublic } from "@/lib/api/public-request.server";
import type { MinutesSignaturePreview, SignatureAnswerResult } from "../types/council-sessions.types";
import { publicSignatureAnswerSchema } from "../validations/council-session.schema";

/**
 * Endpoints públicos de zewa-api: el token del correo de la solicitud de firma
 * es la credencial. `postPublic` reenvía la IP y el navegador del firmante,
 * que zewa-api guarda como evidencia de la firma.
 */

const SIGNATURES_PATH = "/council/minutes-signatures";
const INVALID_LINK = "El enlace para firmar el acta no es válido.";

export async function validateMinutesSignature(
  token: string | undefined,
): Promise<EmailLinkValidation<MinutesSignaturePreview>> {
  return validateEmailLinkToken<MinutesSignaturePreview>(`${SIGNATURES_PATH}/validate`, token, INVALID_LINK);
}

export async function answerMinutesSignature(input: unknown): Promise<ActionResult<SignatureAnswerResult>> {
  return runAction(() =>
    postPublic<SignatureAnswerResult>(`${SIGNATURES_PATH}/answer`, parseInput(publicSignatureAnswerSchema, input)),
  );
}

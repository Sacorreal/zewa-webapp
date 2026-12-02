"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { validateEmailLinkToken } from "@/lib/api/email-link-token.server";
import type { EmailLinkValidation } from "@/lib/api/email-link-validation";
import { postPublic } from "@/lib/api/public-request.server";
import type { CouncilAcceptancePreview, CouncilAcceptanceResult } from "../types/council.types";
import { councilAnswerSchema } from "../validations/council.schema";

/** Endpoints públicos de zewa-api: el token del correo es la credencial. */

const ACCEPTANCE_PATH = "/council/acceptance";
const INVALID_LINK = "El enlace del nombramiento no es válido.";

export async function validateCouncilAcceptance(
  token: string | undefined,
): Promise<EmailLinkValidation<CouncilAcceptancePreview>> {
  return validateEmailLinkToken<CouncilAcceptancePreview>(`${ACCEPTANCE_PATH}/validate`, token, INVALID_LINK);
}

export async function answerCouncilAppointment(
  input: unknown,
): Promise<ActionResult<CouncilAcceptanceResult>> {
  return runAction(() => {
    const { token, answer } = parseInput(councilAnswerSchema, input);
    return postPublic<CouncilAcceptanceResult>(`${ACCEPTANCE_PATH}/${answer}`, { token });
  });
}

"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { validateEmailLinkToken } from "@/lib/api/email-link-token.server";
import type { EmailLinkValidation } from "@/lib/api/email-link-validation";
import { postPublic } from "@/lib/api/public-request.server";
import type { ConciliationWaiverView } from "../types/psc-conciliation.types";
import { conciliationWaiverSchema } from "../validations/psc-conciliation.schema";

/** Renuncia a la conciliación por el enlace del correo (público: el token es la credencial). */

const WAIVERS_PATH = "/public/psc-conciliation-waivers";
const INVALID_LINK = "El enlace de renuncia no es válido.";

export async function validateConciliationWaiver(
  token: string | undefined,
): Promise<EmailLinkValidation<ConciliationWaiverView>> {
  return validateEmailLinkToken<ConciliationWaiverView>(`${WAIVERS_PATH}/validate`, token, INVALID_LINK);
}

export async function waiveConciliation(input: unknown): Promise<ActionResult<void>> {
  return runAction(() => postPublic<void>(`${WAIVERS_PATH}/waive`, parseInput(conciliationWaiverSchema, input)));
}

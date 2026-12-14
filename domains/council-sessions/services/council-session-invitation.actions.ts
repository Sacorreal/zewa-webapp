"use server";

import { type ActionResult, runAction } from "@/lib/actions/action-result";
import { parseInput } from "@/lib/actions/parse-input";
import { validateEmailLinkToken } from "@/lib/api/email-link-token.server";
import type { EmailLinkValidation } from "@/lib/api/email-link-validation";
import { postPublic } from "@/lib/api/public-request.server";
import type { InvitationAnswerResult, SessionInvitationPreview } from "../types/council-sessions.types";
import { sessionInvitationAnswerSchema } from "../validations/council-session.schema";

/** Endpoints públicos de zewa-api: el token del correo de la convocatoria es la credencial. */

const INVITATIONS_PATH = "/council/session-invitations";
const INVALID_LINK = "El enlace de la convocatoria no es válido.";

export async function validateSessionInvitation(
  token: string | undefined,
): Promise<EmailLinkValidation<SessionInvitationPreview>> {
  return validateEmailLinkToken<SessionInvitationPreview>(`${INVITATIONS_PATH}/validate`, token, INVALID_LINK);
}

export async function answerSessionInvitation(input: unknown): Promise<ActionResult<InvitationAnswerResult>> {
  return runAction(() =>
    postPublic<InvitationAnswerResult>(
      `${INVITATIONS_PATH}/respond`,
      parseInput(sessionInvitationAnswerSchema, input),
    ),
  );
}

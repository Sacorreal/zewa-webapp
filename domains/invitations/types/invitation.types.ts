import type { EmailLinkValidation } from "@/lib/api/email-link-validation";

/** A quién activa: `ADMINISTRATOR` (alta del cliente) o `MEMBER` (persona del conjunto, p. ej. consejero). */
export type InvitationAudience = "ADMINISTRATOR" | "MEMBER";

export interface InvitationPreview {
  clientName: string;
  email: string;
  expiresAt: string;
  requiresPassword: boolean;
  audience: InvitationAudience;
}

export interface InvitationAccepted {
  clientName: string;
  email: string;
  audience: InvitationAudience;
}

export type InvitationValidation = EmailLinkValidation<InvitationPreview>;

import type { LoginMode } from "@/domains/tenant-auth/types/tenant-auth.types";
import type { InvitationAudience } from "../types/invitation.types";

/** Pestaña del login a la que vuelve cada invitación tras activar la cuenta. */
export const INVITATION_AUDIENCE_LOGIN_MODE: Record<InvitationAudience, LoginMode> = {
  ADMINISTRATOR: "administrador",
  MEMBER: "residente",
};

interface ActivationCopy {
  title: (clientName: string) => string;
  description: string;
  /** Qué hacer al terminar de activar la cuenta. */
  activated: (clientName: string) => string;
}

export const ACTIVATION_COPY: Record<InvitationAudience, ActivationCopy> = {
  ADMINISTRATOR: {
    title: (clientName) => `Administra ${clientName}`,
    description: "Fuiste invitado como administrador del conjunto en ZEWA.",
    activated: (clientName) =>
      `Ya eres administrador de ${clientName}. Ingresa con el NIT del conjunto y tu contraseña.`,
  },
  MEMBER: {
    title: (clientName) => `Activa tu cuenta en ${clientName}`,
    description:
      "Como miembro del Consejo de administración podrás gestionar las sesiones del consejo y firmar sus actas.",
    activated: (clientName) =>
      `Ya puedes ingresar a ${clientName} con tu correo y tu contraseña en el acceso de residentes, propietarios y consejeros.`,
  },
};

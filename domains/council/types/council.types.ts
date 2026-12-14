export const COUNCIL_ROLES = ["PRESIDENTE", "SECRETARIO", "MIEMBRO"] as const;
export type CouncilRole = (typeof COUNCIL_ROLES)[number];

/** `EXPIRED`: pendiente con el enlace de aceptación vencido (sigue ocupando el cupo). */
export type CouncilMemberStatus = "PENDING" | "ACTIVE" | "DECLINED" | "REMOVED" | "EXPIRED";

/** Cuenta de la persona en la plataforma (para entrar por el acceso de residentes). */
export type CouncilAccountStatus = "ACTIVE" | "PENDING_ACTIVATION" | "ACTIVATION_SENT" | "ACTIVATION_FAILED";

export interface CouncilMember {
  id: string;
  role: CouncilRole;
  status: CouncilMemberStatus;
  memberName: string;
  memberEmail: string;
  property: { id: string; section: string | null; unit: string };
  acceptanceExpiresAt: string | null;
  respondedAt: string | null;
  removedAt: string | null;
  /** Periodo en el consejo: empieza al aceptar; el fin es opcional. */
  termStartsOn: string | null;
  termEndsOn: string | null;
  /** `null` si el nombramiento ya no está vinculado a una persona del censo. */
  accountStatus: CouncilAccountStatus | null;
  createdAt: string;
  updatedAt: string;
}

/** Propietario de un inmueble que se puede nombrar en el consejo. */
export interface CouncilCandidate {
  occupantId: string;
  name: string;
  email: string;
  censusStatus: "PENDING" | "CONFIRMED";
  /** Nombramiento pendiente o vigente de la persona, si ya está en el consejo. */
  appointment: Pick<CouncilMember, "id" | "role" | "status"> | null;
}

export interface CouncilAcceptancePreview {
  tenantName: string;
  memberName: string;
  role: CouncilRole;
  /** Ubicación ya nombrada según el esquema del conjunto («Manzana 3 - Casa 12»). */
  propertyLabel: string;
  expiresAt: string | null;
}

export interface CouncilAcceptanceResult {
  status: CouncilMemberStatus;
}

export interface PendingActivationsResult {
  sent: number;
}

/** Configuración del consejo; `updatedAt` es `null` si nunca se ha guardado. */
export interface CouncilSettings {
  /** Correo colectivo al que se notifica al consejo como órgano. */
  notificationEmail: string | null;
  updatedAt: string | null;
}

import type { CouncilRole } from "@/domains/council/types/council.types";
import type { DocumentType } from "@/domains/properties/types/property.types";

export interface CouncilSeat {
  role: CouncilRole;
  termStartsOn: string | null;
  termEndsOn: string | null;
}

/** Perfil propio en el conjunto (`GET /tenant/me/profile`). */
export interface MemberProfile {
  firstName: string | null;
  lastName: string | null;
  documentType: DocumentType | null;
  documentNumber: string | null;
  email: string;
  phone: string | null;
  roles: string[];
  councilSeat: CouncilSeat | null;
  hasSignature: boolean;
}

/** Firma registrada (`GET /tenant/me/signature`): URL prefirmada o `null`. */
export interface MemberSignature {
  url: string | null;
  updatedAt: string | null;
}

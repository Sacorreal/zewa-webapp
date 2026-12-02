import type { RoleCode } from "@/domains/tenant-auth/content/roles";
import type {
  DocumentType,
  OccupantStatus,
  PropertyReference,
  PropertyRelation,
} from "@/domains/properties/types/property.types";
import type { CouncilMemberStatus, CouncilRole } from "@/domains/council/types/council.types";
import type { RoleComplementKind, RoleManager } from "@/domains/authorization-catalog/types/authorization-catalog.types";

export const MEMBERSHIP_STATUSES = ["PENDING", "ACTIVE", "SUSPENDED", "REVOKED"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export type AssignmentStatus = "ACTIVE" | "SCHEDULED" | "EXPIRED" | "REVOKED";

export const COUNTERPARTY_TYPES = ["PERSON", "COMPANY"] as const;
export type CounterpartyType = (typeof COUNTERPARTY_TYPES)[number];

export interface MemberSummary {
  id: string;
  userId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  documentType: DocumentType | null;
  documentNumber: string | null;
  phone: string | null;
  status: MembershipStatus;
  /** Roles vigentes hoy. */
  roles: RoleCode[];
  createdAt: string;
}

export interface UserRef {
  id: string;
  email: string;
}

export interface RoleContract {
  counterpartyType: CounterpartyType;
  counterpartyName: string;
  counterpartyTaxId: string | null;
  subject: string;
  contractReference: string | null;
  documentName: string | null;
  documentUrl: string | null;
}

export interface RoleAssignment {
  id: string;
  role: RoleCode;
  status: AssignmentStatus;
  startsOn: string;
  endsOn: string | null;
  notes: string | null;
  complement: RoleComplementKind;
  managedBy: RoleManager;
  assignedBy: UserRef | null;
  createdAt: string;
  revokedAt: string | null;
  revokedBy: UserRef | null;
  revocationReason: string | null;
  contract: RoleContract | null;
}

export interface OccupancyComplement {
  occupantId: string;
  relation: PropertyRelation;
  status: OccupantStatus;
  property: PropertyReference & { coefficient: number | null };
}

export interface CouncilSeatComplement {
  id: string;
  role: CouncilRole;
  status: CouncilMemberStatus;
  termStartsOn: string | null;
  termEndsOn: string | null;
  property: PropertyReference;
}

export interface MemberDetail extends MemberSummary {
  /** La ficha es de quien consulta: no puede gestionar sus roles ni su vinculación. */
  self: boolean;
  assignments: RoleAssignment[];
  complements: {
    occupancies: OccupancyComplement[];
    councilSeats: CouncilSeatComplement[];
    proxyAuthorizations: ProxyAuthorization[];
  };
}

export const PROXY_SCOPES = ["ASSEMBLY_REPRESENTATION", "ADMINISTRATIVE_PROCEDURES", "GENERAL"] as const;
export type ProxyScope = (typeof PROXY_SCOPES)[number];
export type ProxyStatus = "ACTIVE" | "SCHEDULED" | "EXPIRED" | "REVOKED";

export interface ProxyPersonRef {
  membershipId: string | null;
  name: string;
  email: string | null;
}

export interface ProxyAuthorization {
  id: string;
  attorney: ProxyPersonRef;
  owner: ProxyPersonRef;
  property: PropertyReference;
  scope: ProxyScope;
  scopeDetails: string | null;
  validFrom: string;
  validUntil: string;
  status: ProxyStatus;
  documentName: string;
  documentUrl: string;
  createdAt: string;
  revokedAt: string | null;
  revocationReason: string | null;
}

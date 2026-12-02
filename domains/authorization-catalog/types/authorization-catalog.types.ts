import type { RoleCode } from "@/domains/tenant-auth/content/roles";

export type RoleComplementKind =
  | "OCCUPANCY"
  | "COUNCIL_SEAT"
  | "PROXY_AUTHORIZATION"
  | "CONTRACT"
  | "TERM"
  | "NONE";

export type RoleManager = "PLATFORM" | "MANUAL" | "CENSUS" | "COUNCIL" | "PROXY_AUTHORIZATIONS";

export interface CatalogRole {
  code: RoleCode;
  name: string;
  description: string;
  isActive: boolean;
  isSystem: boolean;
  complement: RoleComplementKind;
  managedBy: RoleManager;
  capabilityCount: number;
  activeAssignments: number;
  updatedAt: string;
}

export interface CatalogRoleDetail extends CatalogRole {
  capabilityIds: string[];
}

export interface CatalogCapability {
  id: string;
  key: string;
  domain: string;
  name: string;
  description: string;
  isSystem: boolean;
  roles: RoleCode[];
  createdAt: string;
  updatedAt: string;
}

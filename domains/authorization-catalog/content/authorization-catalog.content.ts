import type { Labeled } from "@/components/shared/status-pill";
import type { RoleComplementKind, RoleManager } from "../types/authorization-catalog.types";

export const ADMIN_AUTHORIZATION_ROUTES = {
  roles: "/admin/roles",
  role: (code: string) => `/admin/roles/${code}`,
  capabilities: "/admin/roles/capacidades",
} as const;

export const ROLE_ACTIVE_LABELS: Record<"true" | "false", Labeled> = {
  true: { label: "Activo", tone: "success" },
  false: { label: "Desactivado", tone: "neutral" },
};

export const ROLE_MANAGER_LABELS: Record<RoleManager, string> = {
  PLATFORM: "Lo asigna ZEWA al crear el conjunto",
  MANUAL: "Lo asigna el administrador del conjunto",
  CENSUS: "Sale del censo de inmuebles",
  COUNCIL: "Sale del consejo de administración",
  PROXY_AUTHORIZATIONS: "Sale de las autorizaciones de apoderado",
};

export const ROLE_COMPLEMENT_LABELS: Record<RoleComplementKind, string> = {
  OCCUPANCY: "Inmuebles del censo",
  COUNCIL_SEAT: "Cargo y periodo en el consejo",
  PROXY_AUTHORIZATION: "Autorización de representación",
  CONTRACT: "Contrato de prestación de servicios",
  TERM: "Periodo de designación",
  NONE: "Sin relación complementaria",
};

export const SYSTEM_CAPABILITY_NOTE =
  "Usada por ZEWA: protege una función existente, así que no se elimina ni cambia de clave.";
export const CUSTOM_CAPABILITY_NOTE =
  "Una capacidad nueva no protege ninguna función hasta que ZEWA la consulte en su código.";

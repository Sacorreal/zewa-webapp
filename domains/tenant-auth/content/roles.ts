/** Roles dentro de un conjunto (mismos códigos que `MembershipRoleName` del API). */
export const ROLE_CODES = [
  "ADMINISTRADOR",
  "CONTADOR",
  "REVISOR_FISCAL",
  "PROVEEDOR",
  "OPERADOR",
  "RESIDENTE",
  "PROPIETARIO",
  "APODERADO",
  "CONSEJO_ADMINISTRACION",
  "COMITE_CONVIVENCIA",
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

/**
 * Nombres por defecto. El SUPERADMIN puede renombrar los roles en el catálogo;
 * estas etiquetas solo se usan donde la vista no trae el nombre del catálogo.
 */
export const ROLE_LABELS: Record<RoleCode, string> = {
  ADMINISTRADOR: "Administrador",
  CONTADOR: "Contador",
  REVISOR_FISCAL: "Revisor fiscal",
  PROVEEDOR: "Proveedor",
  OPERADOR: "Operador",
  RESIDENTE: "Residente",
  PROPIETARIO: "Propietario",
  APODERADO: "Apoderado",
  CONSEJO_ADMINISTRACION: "Consejo de administración",
  COMITE_CONVIVENCIA: "Comité de convivencia",
};

/** Roles que asigna a mano el administrador del conjunto (los demás tienen su módulo). */
export const MANUAL_ROLES = [
  "CONTADOR",
  "REVISOR_FISCAL",
  "PROVEEDOR",
  "OPERADOR",
  "COMITE_CONVIVENCIA",
] as const satisfies readonly RoleCode[];

export type ManualRole = (typeof MANUAL_ROLES)[number];

/** Roles cuya asignación lleva los datos de un contrato. */
export const CONTRACT_ROLES: readonly RoleCode[] = ["ADMINISTRADOR", "CONTADOR", "REVISOR_FISCAL", "PROVEEDOR"];

export function roleLabel(role: string): string {
  return ROLE_LABELS[role as RoleCode] ?? role;
}

/** Roles con los que una persona entra por el acceso con correo (todos menos administrador). */
export function isPersonRole(role: string): boolean {
  return role !== "ADMINISTRADOR" && (ROLE_CODES as readonly string[]).includes(role);
}

export function requiresContract(role: string): boolean {
  return CONTRACT_ROLES.includes(role as RoleCode);
}

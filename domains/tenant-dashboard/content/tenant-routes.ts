/** Rutas de la zona del conjunto. Inmuebles, censo y documentos viven dentro del perfil: cambian poco. */
export const TENANT_ROUTES = {
  home: "/conjunto",
  assemblies: "/conjunto/asambleas",
  newAssembly: "/conjunto/asambleas/nueva",
  sanctions: "/conjunto/procesos-sancionatorios",
  newSanction: "/conjunto/procesos-sancionatorios/nuevo",
  conciliations: "/conjunto/procesos-sancionatorios/conciliaciones",
  sanctionNumbering: "/conjunto/procesos-sancionatorios/configuracion",
  fineSchedule: "/conjunto/procesos-sancionatorios/configuracion/tabla-tasacion",
  council: "/conjunto/consejo",
  councilHistory: "/conjunto/consejo/historial",
  councilSessions: "/conjunto/consejo/sesiones",
  councilSessionsSettings: "/conjunto/consejo/sesiones/configuracion",
  newCouncilSession: "/conjunto/consejo/sesiones/nueva",
  members: "/conjunto/roles",
  proxyAuthorizations: "/conjunto/roles/apoderados",
  profile: "/conjunto/perfil",
  properties: "/conjunto/perfil/inmuebles",
  census: "/conjunto/perfil/censo",
  censusVehicles: "/conjunto/perfil/censo/vehiculos",
  censusPets: "/conjunto/perfil/censo/mascotas",
  documents: "/conjunto/perfil/contexto-ia",
  myProfile: "/conjunto/mi-perfil",
} as const;

export const propertyRoute = (id: string) => `${TENANT_ROUTES.properties}/${id}`;

export const assemblyRoute = (id: string) => `${TENANT_ROUTES.assemblies}/${id}`;

export const councilSessionRoute = (id: string) => `${TENANT_ROUTES.councilSessions}/${id}`;

export const sanctionRoute = (id: string) => `${TENANT_ROUTES.sanctions}/${id}`;

/** Edición del hecho de un proceso de convivencia en REGISTRO. */
export const pscCaseEditRoute = (id: string) => `${sanctionRoute(id)}/editar`;

/** Flujo de creación de cada tipo de proceso (`psc`, `ipa`). */
export const sanctionFlowRoute = (type: string) =>
  `${TENANT_ROUTES.newSanction}/${type.toLowerCase()}`;

export const memberRoute = (membershipId: string) => `${TENANT_ROUTES.members}/${membershipId}`;

/** Listado IPA en borrador o confirmado (apertura por asamblea). */
export const ipaBatchRoute = (batchId: string) => `${sanctionFlowRoute("ipa")}/${batchId}`;

const withQuery = (path: string, query: Record<string, string | null | undefined>) => {
  const params = new URLSearchParams(
    Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString();
  return params ? `${path}?${params}` : path;
};

/** Tabla de tasación del conjunto o, con `assemblyId`, la de una asamblea. */
export const fineScheduleRoute = (assemblyId?: string | null) =>
  withQuery(TENANT_ROUTES.fineSchedule, { asamblea: assemblyId });

export const fineProposalRoute = (proposalId: string) => `${TENANT_ROUTES.fineSchedule}/propuestas/${proposalId}`;

export const fineScheduleVersionRoute = (scheduleId: string) =>
  `${TENANT_ROUTES.fineSchedule}/versiones/${scheduleId}`;

/** Confirmación de una versión nueva: desde una propuesta, desde una versión o desde cero. */
export const fineScheduleEditorRoute = (from: { proposalId?: string; versionId?: string; assemblyId?: string | null }) =>
  withQuery(`${TENANT_ROUTES.fineSchedule}/confirmar`, {
    propuesta: from.proposalId,
    version: from.versionId,
    asamblea: from.assemblyId,
  });

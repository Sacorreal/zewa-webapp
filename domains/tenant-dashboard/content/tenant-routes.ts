/** Rutas de la zona del conjunto. Inmuebles, censo y documentos viven dentro del perfil: cambian poco. */
export const TENANT_ROUTES = {
  home: "/conjunto",
  assemblies: "/conjunto/asambleas",
  newAssembly: "/conjunto/asambleas/nueva",
  sanctions: "/conjunto/procesos-sancionatorios",
  newSanction: "/conjunto/procesos-sancionatorios/nuevo",
  sanctionNumbering: "/conjunto/procesos-sancionatorios/configuracion",
  council: "/conjunto/consejo",
  councilHistory: "/conjunto/consejo/historial",
  members: "/conjunto/roles",
  proxyAuthorizations: "/conjunto/roles/apoderados",
  profile: "/conjunto/perfil",
  properties: "/conjunto/perfil/inmuebles",
  census: "/conjunto/perfil/censo",
  documents: "/conjunto/perfil/contexto-ia",
} as const;

export const propertyRoute = (id: string) => `${TENANT_ROUTES.properties}/${id}`;

export const assemblyRoute = (id: string) => `${TENANT_ROUTES.assemblies}/${id}`;

export const sanctionRoute = (id: string) => `${TENANT_ROUTES.sanctions}/${id}`;

/** Flujo de creación de cada tipo de proceso (`psc`, `ipa`). */
export const sanctionFlowRoute = (type: string) =>
  `${TENANT_ROUTES.newSanction}/${type.toLowerCase()}`;

export const memberRoute = (membershipId: string) => `${TENANT_ROUTES.members}/${membershipId}`;

/** Listado IPA en borrador o confirmado (apertura por asamblea). */
export const ipaBatchRoute = (batchId: string) => `${sanctionFlowRoute("ipa")}/${batchId}`;

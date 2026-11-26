/** Rutas de la zona del conjunto. Inmuebles, censo y documentos viven dentro del perfil: cambian poco. */
export const TENANT_ROUTES = {
  home: "/conjunto",
  sanctions: "/conjunto/procesos-sancionatorios",
  profile: "/conjunto/perfil",
  properties: "/conjunto/perfil/inmuebles",
  census: "/conjunto/perfil/censo",
  documents: "/conjunto/perfil/contexto-ia",
} as const;

export const propertyRoute = (id: string) => `${TENANT_ROUTES.properties}/${id}`;

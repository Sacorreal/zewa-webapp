/** Rutas de la zona del conjunto. */
export const TENANT_ROUTES = {
  home: "/conjunto",
  sanctions: "/conjunto/procesos-sancionatorios",
  properties: "/conjunto/inmuebles",
  census: "/conjunto/censo",
  profile: "/conjunto/perfil",
} as const;

export const propertyRoute = (id: string) => `${TENANT_ROUTES.properties}/${id}`;

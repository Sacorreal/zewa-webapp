import type { CatalogCapability } from "../types/authorization-catalog.types";

export interface CapabilityGroup {
  domain: string;
  items: CatalogCapability[];
}

/** Agrupa por dominio conservando el orden que entrega el API (dominio, clave). */
export function groupByDomain(capabilities: readonly CatalogCapability[]): CapabilityGroup[] {
  const groups = new Map<string, CatalogCapability[]>();
  for (const capability of capabilities) {
    groups.set(capability.domain, [...(groups.get(capability.domain) ?? []), capability]);
  }
  return [...groups].map(([domain, items]) => ({ domain, items }));
}

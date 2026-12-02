import { unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp } from "@/lib/forms/csv-import";
import { unitLocationSchemeQuery } from "@/lib/forms/unit-location-scheme";
import type { UnitLocationSchemeInput } from "@/lib/validation/unit-location";

const STRUCTURE_PURPOSE = "de la unidad (p. ej. 1, A o 101)";

/** Plantilla para el esquema elegido en el formulario de creación. */
export const newStructureTemplateHref = (location: UnitLocationSchemeInput): string =>
  `/admin/clients/plantilla-estructura?${unitLocationSchemeQuery(location)}`;

/** Plantilla con el esquema guardado del cliente. */
export const clientStructureTemplateHref = (clientId: string): string =>
  `/admin/clients/${clientId}/plantilla-estructura`;

/** Ayuda de la plantilla de estructura (la plantilla la genera zewa-api). */
export const structureCsvColumns = (scheme: UnitLocationScheme): CsvColumnHelp[] =>
  unitLocationCsvColumns(scheme, STRUCTURE_PURPOSE);

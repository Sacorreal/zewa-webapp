import type { CsvColumnHelp } from "@/lib/forms/csv-import";
import type { UnitLocation, UnitLocationScheme, UnitStructure } from "../types/structure.types";

export const DEFAULT_UNIT_LOCATION_SCHEME: UnitLocationScheme = {
  sectionLabel: "Torre",
  unitLabel: "Apartamento",
};

export const hasSections = ({ sectionLabel }: UnitLocationScheme): boolean => sectionLabel !== null;

/** «Manzana 3 · Casa 12» o, sin agrupación, «Casa 12». */
export function formatUnitLocation({ sectionLabel, unitLabel }: UnitLocationScheme, { section, unit }: UnitLocation) {
  const unitPart = `${unitLabel} ${unit}`;
  return sectionLabel && section !== null ? `${sectionLabel} ${section} · ${unitPart}` : unitPart;
}

/** Encabezado CSV de un nombre (`Etapa Única` → `etapa_unica`); refleja `normalizeKey` de zewa-api. */
export const csvColumnKey = (label: string): string =>
  label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

/** Columnas de ubicación de una plantilla CSV, con los nombres del conjunto. */
export function unitLocationCsvColumns(scheme: UnitLocationScheme, purpose: string): CsvColumnHelp[] {
  const unitColumn = { key: csvColumnKey(scheme.unitLabel), required: true, description: `${scheme.unitLabel} ${purpose}.` };
  return scheme.sectionLabel
    ? [
        { key: csvColumnKey(scheme.sectionLabel), required: true, description: `${scheme.sectionLabel} ${purpose}.` },
        unitColumn,
      ]
    : [unitColumn];
}

/** Nombre en minúscula para textos corridos («casas», «apartamentos»). */
export const lowerLabel = (label: string): string => label.toLocaleLowerCase("es-CO");

/** Plural simple en español («Torre» → «Torres», «Local» → «Locales»). */
export function pluralLabel(label: string): string {
  return /[aeiouáéó]$/i.test(label) ? `${label}s` : `${label}es`;
}

/** «2 torres · 40 apartamentos» o «40 casas». */
export function describeStructure({ scheme, sections }: UnitStructure): string {
  const units = sections.reduce((total, { units: list }) => total + list.length, 0);
  const unitsText = `${units} ${lowerLabel(units === 1 ? scheme.unitLabel : pluralLabel(scheme.unitLabel))}`;
  if (!scheme.sectionLabel) return unitsText;
  const sectionsText = `${sections.length} ${lowerLabel(sections.length === 1 ? scheme.sectionLabel : pluralLabel(scheme.sectionLabel))}`;
  return `${sectionsText} · ${unitsText}`;
}

/** Unidades de la estructura en una lista plana. */
export const structureUnitCount = ({ sections }: UnitStructure): number =>
  sections.reduce((total, { units }) => total + units.length, 0);

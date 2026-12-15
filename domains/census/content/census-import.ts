import { unitLocationCsvColumns } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import type { CsvColumnHelp, CsvImportResult } from "@/lib/forms/csv-import";

/**
 * Plantilla del censo (la genera zewa-api): una fila por registro. `tipo_registro`
 * dice qué es cada fila y cada una llena solo las columnas de su tipo.
 */
const RECORD_CSV_COLUMNS: readonly CsvColumnHelp[] = [
  {
    key: "tipo_registro",
    required: true,
    description: "PROPIETARIO, ARRENDATARIO, RESIDENTE, VEHICULO o MASCOTA.",
  },
  {
    key: "ocupacion",
    required: false,
    description:
      "Unidad: PROPIETARIO, ARRENDATARIO o DESOCUPADO. Si falta: arrendado cuando hay arrendatarios; si no, habitado por el propietario.",
  },
  { key: "inmobiliaria", required: false, description: "Unidad: SI o NO, si la administra una inmobiliaria." },
  { key: "nombre_inmobiliaria", required: false, description: "Unidad: nombre de la inmobiliaria." },
  { key: "nombres", required: false, description: "Persona: nombres (obligatorio)." },
  { key: "apellidos", required: false, description: "Persona: apellidos (obligatorio)." },
  {
    key: "tipo_documento",
    required: false,
    description: "Persona: CC, CE, TI, PA, PPT o NIT (obligatorio si hay número).",
  },
  { key: "numero_documento", required: false, description: "Persona: número de documento, sin puntos." },
  {
    key: "correo",
    required: false,
    description: "Persona: correo electrónico (obligatorio); con él confirmará sus datos.",
  },
  { key: "celular", required: false, description: "Persona: celular." },
  { key: "telefono_1", required: false, description: "Persona: teléfono 1." },
  { key: "telefono_2", required: false, description: "Persona: teléfono 2." },
  { key: "fecha_nacimiento", required: false, description: "Persona: fecha de nacimiento (AAAA-MM-DD o DD/MM/AAAA)." },
  {
    key: "fecha_llegada",
    required: false,
    description: "Arrendatario o residente: fecha de llegada (AAAA-MM-DD o DD/MM/AAAA).",
  },
  {
    key: "parentesco",
    required: false,
    description: "Residente: CONYUGE, HIJO, PADRE, HERMANO, NIETO, OTRO_FAMILIAR o NO_FAMILIAR.",
  },
  {
    key: "clase_vehiculo",
    required: false,
    description: "Vehículo: CARRO, MOTO, CAMIONETA, BICICLETA u OTRO (obligatorio).",
  },
  { key: "marca", required: false, description: "Vehículo: marca." },
  { key: "modelo", required: false, description: "Vehículo: modelo (línea o año)." },
  { key: "color", required: false, description: "Vehículo: color." },
  { key: "placa", required: false, description: "Vehículo: placa (obligatoria para carros, motos y camionetas)." },
  { key: "tipo_mascota", required: false, description: "Mascota: PERRO, GATO, AVE, PEZ u OTRO (obligatorio)." },
  { key: "raza", required: false, description: "Mascota: raza o especie." },
  { key: "nombre_mascota", required: false, description: "Mascota: nombre." },
  { key: "cantidad", required: false, description: "Mascota: cantidad (1 si se deja vacía)." },
];

export const censusCsvColumns = (scheme: UnitLocationScheme): CsvColumnHelp[] => [
  ...unitLocationCsvColumns(scheme, "de la unidad, como está en la estructura del conjunto"),
  ...RECORD_CSV_COLUMNS,
];

/** Resultado de la carga del censo: personas nuevas y actualizadas, vehículos y mascotas. */
export interface CensusImportResult extends CsvImportResult {
  vehicles: number;
  pets: number;
}

/** «2 personas nuevas y 1 actualizada, 3 vehículos y 1 mascota». */
export function describeCensusImport({ created, updated, vehicles, pets }: CensusImportResult): string {
  const people = `${created} ${created === 1 ? "persona nueva" : "personas nuevas"} y ${updated} ${
    updated === 1 ? "actualizada" : "actualizadas"
  }`;
  return `${people}, ${vehicles} ${vehicles === 1 ? "vehículo" : "vehículos"} y ${pets} ${
    pets === 1 ? "mascota" : "mascotas"
  }`;
}

/** Aviso del formato del censo (Ley 1581 de 2012, habeas data). */
export const PERSONAL_DATA_NOTICE =
  "La información del censo se trata conforme a la Ley 1581 de 2012 (protección de datos personales) y solo para las finalidades de la administración del conjunto.";

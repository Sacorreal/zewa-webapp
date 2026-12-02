/**
 * Cómo nombra el conjunto la ubicación de sus unidades: agrupación opcional
 * («Torre», «Manzana») y unidad («Apartamento», «Casa»). Lo define el SUPERADMIN.
 */
export interface UnitLocationScheme {
  /** `null`: el conjunto no agrupa sus unidades (un solo nivel). */
  sectionLabel: string | null;
  unitLabel: string;
}

/** Ubicación de una unidad; `section` es `null` en conjuntos sin agrupación. */
export interface UnitLocation {
  section: string | null;
  unit: string;
}

/** Unidad de la estructura del conjunto: es el inmueble (`id`) dentro de su agrupación. */
export interface StructureUnit {
  id: string;
  unit: string;
}

/** Agrupación con sus unidades, en orden natural (lo entrega zewa-api). */
export interface UnitSection {
  section: string | null;
  units: StructureUnit[];
}

/** Estructura del conjunto: su esquema de ubicación y las unidades agrupadas. */
export interface UnitStructure {
  scheme: UnitLocationScheme;
  sections: UnitSection[];
}

/** Unidad elegida en un selector. */
export interface UnitSelection extends UnitLocation {
  propertyId: string;
}

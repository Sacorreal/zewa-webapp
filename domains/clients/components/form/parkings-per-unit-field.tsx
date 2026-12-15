import type { UseFormRegisterReturn } from "react-hook-form";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { PARKINGS_PER_UNIT } from "@/lib/validation/parkings-per-unit";

const FIELD_ID = "parkingsPerUnit";
const HINT = `Cuántos parqueaderos privados puede tener cada unidad (${PARKINGS_PER_UNIT.min} a ${PARKINGS_PER_UNIT.max}). Define las columnas de parqueaderos del CSV de estructura; con 0 no se registran.`;

interface ParkingsPerUnitFieldProps {
  registration: UseFormRegisterReturn;
  error?: string;
  disabled?: boolean;
}

/** Máximo de parqueaderos por unidad del conjunto (configuración global del cliente). */
export function ParkingsPerUnitField({ registration, error, disabled }: ParkingsPerUnitFieldProps) {
  return (
    <FormField id={FIELD_ID} label="Parqueaderos por unidad" error={error} hint={HINT}>
      <Input
        {...fieldA11y(FIELD_ID, error, HINT)}
        type="number"
        inputMode="numeric"
        min={PARKINGS_PER_UNIT.min}
        max={PARKINGS_PER_UNIT.max}
        step={1}
        className="max-w-32"
        disabled={disabled}
        {...registration}
      />
    </FormField>
  );
}

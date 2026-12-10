"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldMessage, fieldA11y } from "@/components/shared/form-field";
import { joinNit, type NitParts, splitNit } from "@/lib/validation/nit";

const NOT_BASE_CHARS = /[^\d.\s]/g;
const NOT_DIGIT = /\D/g;
const DEFAULT_HINT = "Número sin el dígito de verificación (p. ej. 900.123.456) y el DV en su propia casilla (p. ej. 8).";

interface NitInputProps {
  id: string;
  label: string;
  /** Valor combinado `<número>-<dv>` del formulario. */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  autoFocus?: boolean;
  autoComplete?: string;
}

/**
 * NIT en dos campos: el número y, aparte, su dígito de verificación (DV).
 * Entrega al formulario un único valor `<número>-<dv>`.
 */
export function NitInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint = DEFAULT_HINT,
  autoFocus,
  autoComplete,
}: NitInputProps) {
  const parts = splitNit(value);
  const checkDigitId = `${id}-dv`;
  const a11y = fieldA11y(id, error, hint);
  const update = (changes: Partial<NitParts>) => onChange(joinNit({ ...parts, ...changes }));

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-end gap-2">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor={id}>{label}</Label>
          <Input
            {...a11y}
            inputMode="numeric"
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            value={parts.base}
            onChange={(event) => update({ base: event.target.value.replace(NOT_BASE_CHARS, "") })}
            onBlur={onBlur}
          />
        </div>
        <span aria-hidden className="pb-2 text-ink-soft">
          -
        </span>
        <div className="flex w-20 flex-col gap-1.5">
          <Label htmlFor={checkDigitId}>DV</Label>
          <Input
            id={checkDigitId}
            aria-label="Dígito de verificación del NIT"
            aria-invalid={a11y["aria-invalid"]}
            aria-describedby={a11y["aria-describedby"]}
            inputMode="numeric"
            maxLength={1}
            className="text-center"
            value={parts.checkDigit}
            onChange={(event) => update({ checkDigit: event.target.value.replace(NOT_DIGIT, "") })}
            onBlur={onBlur}
          />
        </div>
      </div>
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

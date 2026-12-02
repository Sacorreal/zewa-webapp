"use client";

import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { COUNCIL_ROLE_LABELS } from "../content/council-labels";
import { useCouncilCandidates } from "../hooks/use-council.hooks";

interface CouncilCandidatesFieldProps {
  propertyId: string;
  value: string | null;
  onChange: (occupantId: string | null) => void;
  disabled?: boolean;
  error?: string;
}

const NO_OWNERS =
  "Este inmueble no tiene propietarios en el censo. Regístralos en Perfil del conjunto → Censo.";

/**
 * Propietarios del inmueble elegido. Con uno solo disponible queda elegido;
 * con varios, el administrador indica cuál hace parte del consejo.
 */
export function CouncilCandidatesField({
  propertyId,
  value,
  onChange,
  disabled,
  error,
}: CouncilCandidatesFieldProps) {
  const candidates = useCouncilCandidates(propertyId);
  const available = candidates.data?.filter(({ appointment }) => appointment === null) ?? [];
  const onlyAvailable = available.length === 1 ? available[0].occupantId : null;

  useEffect(() => {
    if (onlyAvailable && value === null) onChange(onlyAvailable);
  }, [onlyAvailable, value, onChange]);

  if (candidates.isPending) {
    return <Skeleton className="h-20" aria-busy="true" />;
  }
  if (candidates.isError) {
    return <p className="text-sm text-destructive">{candidates.error.message}</p>;
  }
  if (candidates.data.length === 0) {
    return <p className="text-sm text-warning-ink">{NO_OWNERS}</p>;
  }

  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={error ? "council-owner-error" : undefined}>
      <legend className="mb-1 text-sm font-medium text-navy">
        {candidates.data.length > 1 ? "¿Cuál de los propietarios hace parte del consejo?" : "Propietario"}
      </legend>
      {candidates.data.map((candidate) => {
        const seated = candidate.appointment !== null;
        return (
          <label
            key={candidate.occupantId}
            className={cn(
              "flex items-start gap-3 rounded-card border border-line p-3 text-sm",
              seated ? "bg-subtle text-ink-soft" : "cursor-pointer has-checked:border-petrol",
            )}
          >
            <input
              type="radio"
              name="council-owner"
              className="mt-1"
              value={candidate.occupantId}
              checked={value === candidate.occupantId}
              disabled={disabled || seated}
              onChange={() => onChange(candidate.occupantId)}
            />
            <span className="flex flex-col">
              <span className="font-medium text-navy">{candidate.name}</span>
              <span className="text-ink-soft">{candidate.email}</span>
              {candidate.appointment && (
                <span className="text-xs">
                  Ya está en el consejo como {COUNCIL_ROLE_LABELS[candidate.appointment.role].toLowerCase()}.
                </span>
              )}
            </span>
          </label>
        );
      })}
      {error && (
        <p id="council-owner-error" role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}

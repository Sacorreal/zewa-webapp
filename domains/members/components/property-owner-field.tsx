"use client";

import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePropertyOwners } from "../hooks/use-members.hooks";

interface PropertyOwnerFieldProps {
  propertyId: string;
  value: string;
  onChange: (occupantId: string) => void;
  disabled?: boolean;
  error?: string;
}

const NO_OWNERS = "Este inmueble no tiene propietarios en el censo. Regístralos en Perfil del conjunto → Censo.";

/** Propietario del inmueble que otorga el poder; con uno solo queda elegido. */
export function PropertyOwnerField({ propertyId, value, onChange, disabled, error }: PropertyOwnerFieldProps) {
  const owners = usePropertyOwners(propertyId);
  const only = owners.data?.length === 1 ? owners.data[0].occupantId : null;

  useEffect(() => {
    if (only && !value) onChange(only);
  }, [only, value, onChange]);

  if (owners.isPending) return <Skeleton className="h-16" aria-busy="true" />;
  if (owners.isError) return <p className="text-sm text-destructive">{owners.error.message}</p>;
  if (owners.data.length === 0) return <p className="text-sm text-ink-soft">{NO_OWNERS}</p>;

  return (
    <fieldset className="flex flex-col gap-2" aria-invalid={error ? true : undefined}>
      <legend className="mb-1 text-sm font-medium text-navy">Propietario que otorga el poder</legend>
      {owners.data.map((owner) => (
        <label
          key={owner.occupantId}
          className={cn(
            "flex items-center gap-3 rounded-md border px-3 py-2 text-sm",
            value === owner.occupantId ? "border-petrol bg-sage" : "border-line",
          )}
        >
          <input
            type="radio"
            name={`owner-${propertyId}`}
            className="size-4 accent-petrol"
            checked={value === owner.occupantId}
            onChange={() => onChange(owner.occupantId)}
            disabled={disabled}
          />
          <span className="flex flex-col">
            <span className="font-medium text-navy">{owner.name}</span>
            <span className="text-xs text-ink-soft">{owner.email}</span>
          </span>
        </label>
      ))}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}

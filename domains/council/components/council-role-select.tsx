"use client";

import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COUNCIL_ROLE_LABELS } from "../content/council-labels";
import { COUNCIL_ROLES, type CouncilRole } from "../types/council.types";

const ROLE_ITEMS = COUNCIL_ROLES.map((role) => ({ value: role, label: COUNCIL_ROLE_LABELS[role] }));

interface CouncilRoleSelectProps {
  id: string;
  value: CouncilRole | null;
  onChange: (role: CouncilRole) => void;
  /** Roles de cupo único ya ocupados por otra persona. */
  taken: ReadonlySet<CouncilRole>;
  disabled?: boolean;
  error?: string;
}

export function CouncilRoleSelect({ id, value, onChange, taken, disabled, error }: CouncilRoleSelectProps) {
  const hint = taken.size > 0 ? "Presidente y secretario tienen un solo cupo cada uno." : undefined;
  return (
    <FormField id={id} label="Rol en el consejo" error={error} hint={hint}>
      <Select
        items={ROLE_ITEMS}
        value={value}
        disabled={disabled}
        onValueChange={(next) => next && onChange(next as CouncilRole)}
      >
        <SelectTrigger {...fieldA11y(id, error, hint)} className="w-full">
          <SelectValue placeholder="Elige el rol" />
        </SelectTrigger>
        <SelectContent>
          {ROLE_ITEMS.map((item) => (
            <SelectItem key={item.value} value={item.value} disabled={taken.has(item.value)}>
              {item.label}
              {taken.has(item.value) && " (asignado)"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}

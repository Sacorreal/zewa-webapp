"use client";

import { fieldA11y } from "@/components/shared/form-field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MANUAL_ROLES, type ManualRole, ROLE_LABELS } from "@/domains/tenant-auth/content/roles";

interface ManualRoleSelectProps {
  id: string;
  value: ManualRole | "" | undefined;
  onChange: (role: ManualRole) => void;
  /** Roles que la persona ya tiene vigentes o programados. */
  taken?: readonly string[];
  error?: string;
  disabled?: boolean;
}

const ITEMS = MANUAL_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

/** Solo los roles que asigna el administrador; los demás salen de su módulo. */
export function ManualRoleSelect({ id, value, onChange, taken = [], error, disabled }: ManualRoleSelectProps) {
  return (
    <Select
      items={ITEMS}
      value={value || null}
      onValueChange={(next) => next && onChange(next as ManualRole)}
      disabled={disabled}
    >
      <SelectTrigger {...fieldA11y(id, error)} className="w-full">
        <SelectValue placeholder="Elegir rol" />
      </SelectTrigger>
      <SelectContent>
        {ITEMS.map((item) => (
          <SelectItem key={item.value} value={item.value} disabled={taken.includes(item.value)}>
            {item.label}
            {taken.includes(item.value) && " (ya lo tiene)"}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

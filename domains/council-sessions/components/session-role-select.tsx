"use client";

import { ChoiceSelect } from "@/components/shared/choice-select";
import { SESSION_ROLE_LABELS } from "../content/council-session-labels";
import { SESSION_ROLES, type SessionRole } from "../types/council-sessions.types";

const ROLE_CHOICES = SESSION_ROLES.map((role) => ({ value: role, label: SESSION_ROLE_LABELS[role] }));

interface SessionRoleSelectProps {
  id: string;
  value: SessionRole;
  onChange: (role: SessionRole) => void;
  disabled?: boolean;
}

/** Rol que la persona ocupó en esta sesión: Presidente, Secretario o Consejero. */
export function SessionRoleSelect({ id, value, onChange, disabled }: SessionRoleSelectProps) {
  return (
    <ChoiceSelect
      id={id}
      choices={ROLE_CHOICES}
      value={value}
      onChange={onChange}
      placeholder="Rol en la sesión"
      disabled={disabled}
    />
  );
}

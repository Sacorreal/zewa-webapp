"use client";

import { useDeferredValue, useState } from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { memberName } from "../content/members-labels";
import { useAttorneyCandidates } from "../hooks/use-members.hooks";

interface AttorneyMemberFieldProps {
  value: string;
  onChange: (membershipId: string) => void;
  disabled?: boolean;
  error?: string;
}

/** Busca entre las personas ya vinculadas al conjunto. */
export function AttorneyMemberField({ value, onChange, disabled, error }: AttorneyMemberFieldProps) {
  const [search, setSearch] = useState("");
  const candidates = useAttorneyCandidates(useDeferredValue(search));

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar por nombre, correo o documento"
        aria-label="Buscar a la persona apoderada"
        disabled={disabled}
      />
      {candidates.isPending ? (
        <Skeleton className="h-24" aria-busy="true" />
      ) : (
        <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto" role="radiogroup" aria-label="Persona apoderada">
          {(candidates.data ?? [])
            .filter(({ status }) => status !== "REVOKED")
            .map((member) => (
              <li key={member.id}>
                <label
                  className={cn(
                    "flex items-center gap-3 rounded-md border px-3 py-2 text-sm",
                    value === member.id ? "border-petrol bg-sage" : "border-line",
                  )}
                >
                  <input
                    type="radio"
                    name="attorney-member"
                    className="size-4 accent-petrol"
                    checked={value === member.id}
                    onChange={() => onChange(member.id)}
                    disabled={disabled}
                  />
                  <span className="flex flex-col">
                    <span className="font-medium text-navy">{memberName(member)}</span>
                    <span className="text-xs text-ink-soft">{member.email}</span>
                  </span>
                </label>
              </li>
            ))}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

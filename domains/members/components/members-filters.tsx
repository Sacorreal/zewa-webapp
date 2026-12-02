"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { ListFilters } from "@/components/shared/list-filters";
import { ROLE_CODES, ROLE_LABELS } from "@/domains/tenant-auth/content/roles";
import { cn } from "@/lib/utils";
import { MEMBERSHIP_STATUS_LABELS } from "../content/members-labels";
import { MEMBERSHIP_STATUSES } from "../types/members.types";

const STATUS_OPTIONS = MEMBERSHIP_STATUSES.map((status) => ({
  value: status,
  label: MEMBERSHIP_STATUS_LABELS[status].label,
}));

/**
 * Búsqueda, estado y filtro por roles vigentes (RF-10): varios roles a la vez,
 * con «cualquiera» o «todos». Todo vive en la URL.
 */
export function MembersFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const selected = (searchParams.get("roles") ?? "").split(",").filter(Boolean);
  const match = searchParams.get("match") === "all" ? "all" : "any";

  function update(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  function toggleRole(role: string) {
    const next = selected.includes(role) ? selected.filter((item) => item !== role) : [...selected, role];
    update({ roles: next.join(",") || null, match: next.length > 1 && match === "all" ? "all" : null });
  }

  return (
    <div className="flex flex-col gap-3" aria-busy={pending}>
      <ListFilters
        searchLabel="Buscar personas"
        searchPlaceholder="Buscar por nombre, correo o documento"
        selects={[
          {
            param: "status",
            label: "Vinculación",
            allLabel: "Vigentes (sin finalizadas)",
            options: STATUS_OPTIONS,
            className: "sm:w-60",
          },
        ]}
      />
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Filtrar por roles vigentes</legend>
        {ROLE_CODES.map((role) => {
          const active = selected.includes(role);
          return (
            <button
              key={role}
              type="button"
              aria-pressed={active}
              onClick={() => toggleRole(role)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active ? "border-petrol bg-sage text-petrol" : "border-line bg-white text-ink-soft hover:border-petrol",
              )}
            >
              {ROLE_LABELS[role]}
            </button>
          );
        })}
        {selected.length > 1 && (
          <label className="ml-auto flex items-center gap-2 text-xs text-ink-soft">
            <input
              type="checkbox"
              className="size-4 accent-petrol"
              checked={match === "all"}
              onChange={(event) => update({ match: event.target.checked ? "all" : null })}
            />
            Con todos los roles elegidos a la vez
          </label>
        )}
      </fieldset>
    </div>
  );
}

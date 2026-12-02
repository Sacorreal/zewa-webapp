"use client";

import { useMemo, useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import { groupByDomain } from "../content/capability-groups";
import { useSetRoleCapabilities } from "../hooks/use-authorization-catalog.hooks";
import type { CatalogCapability, CatalogRoleDetail } from "../types/authorization-catalog.types";

interface RoleCapabilitiesChecklistProps {
  role: CatalogRoleDetail;
  capabilities: CatalogCapability[];
}

const sameSet = (a: ReadonlySet<string>, b: ReadonlySet<string>) =>
  a.size === b.size && [...a].every((id) => b.has(id));

/**
 * Capacidades del rol, agrupadas por dominio. Se guardan todas a la vez y
 * aplican desde la siguiente petición de cada persona con el rol.
 */
export function RoleCapabilitiesChecklist({ role, capabilities }: RoleCapabilitiesChecklistProps) {
  const [saved, setSaved] = useState(() => new Set(role.capabilityIds));
  const [selected, setSelected] = useState(() => new Set(role.capabilityIds));
  const [confirming, setConfirming] = useState(false);
  const save = useSetRoleCapabilities(role.code);
  const groups = useMemo(() => groupByDomain(capabilities), [capabilities]);
  const dirty = !sameSet(saved, selected);

  function toggle(ids: readonly string[], checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  function confirm() {
    save.mutate([...selected], {
      onSuccess: (updated) => {
        const ids = new Set(updated.capabilityIds);
        setSaved(ids);
        setSelected(new Set(ids));
        setConfirming(false);
      },
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <FormAlert message={save.error?.message} />
      {groups.map(({ domain, items }) => {
        const ids = items.map(({ id }) => id);
        const all = ids.every((id) => selected.has(id));
        return (
          <fieldset key={domain} className="rounded-card border border-line p-4">
            <legend className="px-1 text-sm font-semibold text-navy">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-petrol"
                  checked={all}
                  onChange={(event) => toggle(ids, event.target.checked)}
                  aria-label={`Todas las capacidades de ${domain}`}
                />
                {domain}
              </label>
            </legend>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {items.map((capability) => (
                <li key={capability.id}>
                  <label className="flex items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="mt-0.5 size-4 shrink-0 accent-petrol"
                      checked={selected.has(capability.id)}
                      onChange={(event) => toggle([capability.id], event.target.checked)}
                    />
                    <span className="flex flex-col">
                      <span className="font-medium text-navy">{capability.name}</span>
                      <span className="font-mono text-xs text-ink-soft">{capability.key}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        );
      })}
      <div className="flex justify-end gap-2">
        <Button variant="outline" disabled={!dirty || save.isPending} onClick={() => setSelected(new Set(saved))}>
          Descartar
        </Button>
        <Button disabled={!dirty || save.isPending} onClick={() => setConfirming(true)}>
          Guardar capacidades
        </Button>
      </div>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Cambiar las capacidades de ${role.name}`}
        description={`El cambio aplica de inmediato a las ${role.activeAssignments} asignaciones vigentes de este rol en todos los conjuntos.`}
        confirmLabel="Guardar capacidades"
        pending={save.isPending}
        onConfirm={confirm}
      />
    </div>
  );
}

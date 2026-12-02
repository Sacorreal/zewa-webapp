import { KeyRound } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { roleLabel } from "@/domains/tenant-auth/content/roles";
import type { CatalogCapability } from "../types/authorization-catalog.types";
import { CapabilityFormDialog } from "./capability-form-dialog";
import { RemoveCapabilityButton } from "./remove-capability-button";

const COLUMNS = ["Capacidad", "Dominio", "Roles que la otorgan", "Origen", "Acciones"] as const;

export function CatalogCapabilitiesTable({ capabilities }: { capabilities: CatalogCapability[] }) {
  if (capabilities.length === 0) {
    return (
      <EmptyState
        icon={KeyRound}
        title="Sin capacidades"
        description="Ninguna capacidad coincide con la búsqueda."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {capabilities.map((capability) => (
        <TableRow key={capability.id}>
          <TableCell className="px-4 whitespace-normal">
            <span className="flex flex-col">
              <span className="font-medium text-navy">{capability.name}</span>
              <span className="font-mono text-xs text-ink-soft">{capability.key}</span>
            </span>
          </TableCell>
          <TableCell className="px-4 text-ink-soft">{capability.domain}</TableCell>
          <TableCell className="px-4 whitespace-normal text-ink-soft">
            {capability.roles.length ? capability.roles.map(roleLabel).join(", ") : "Ninguno"}
          </TableCell>
          <TableCell className="px-4">
            <StatusPill
              {...(capability.isSystem
                ? { label: "Usada por ZEWA", tone: "success" }
                : { label: "Personalizada", tone: "neutral" })}
            />
          </TableCell>
          <TableCell className="px-4">
            <span className="flex gap-1">
              <CapabilityFormDialog capability={capability} />
              {!capability.isSystem && <RemoveCapabilityButton capability={capability} />}
            </span>
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}

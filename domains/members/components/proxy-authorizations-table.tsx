"use client";

import { FileSignature, FileText, Undo2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ReasonDialog } from "@/components/shared/reason-dialog";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { memberRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate } from "@/lib/format";
import { PROXY_SCOPE_LABELS, PROXY_STATUS_LABELS } from "../content/members-labels";
import { useRevokeProxyAuthorization } from "../hooks/use-members.hooks";
import type { ProxyAuthorization } from "../types/members.types";

const COLUMNS = ["Apoderado", "Otorga", "Alcance", "Vigencia", "Estado", "Acciones"] as const;

function RevokeProxyButton({ authorization }: { authorization: ProxyAuthorization }) {
  const [open, setOpen] = useState(false);
  const revoke = useRevokeProxyAuthorization(authorization.id);
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setOpen(true)}
        aria-label={`Revocar el poder de ${authorization.attorney.name}`}
      >
        <Undo2 aria-hidden="true" />
      </Button>
      <ReasonDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) revoke.reset();
        }}
        title={`Revocar el poder de ${authorization.attorney.name}`}
        description="Deja de autorizar cualquier actuación desde ahora. Si era su último poder vigente, pierde el rol de apoderado."
        confirmLabel="Revocar poder"
        tone="destructive"
        pending={revoke.isPending}
        error={revoke.error?.message}
        onConfirm={(reason) => revoke.mutate({ reason }, { onSuccess: () => setOpen(false) })}
      />
    </>
  );
}

export function ProxyAuthorizationsTable({
  authorizations,
  scheme,
}: {
  authorizations: ProxyAuthorization[];
  scheme: UnitLocationScheme;
}) {
  if (authorizations.length === 0) {
    return (
      <EmptyState
        icon={FileSignature}
        title="Sin poderes registrados"
        description="Registra los poderes que los propietarios otorgan para representarlos."
      />
    );
  }

  return (
    <TableCard columns={COLUMNS}>
      {authorizations.map((authorization) => (
        <TableRow key={authorization.id}>
          <TableCell className="px-4">
            {authorization.attorney.membershipId ? (
              <Link href={memberRoute(authorization.attorney.membershipId)} className="font-medium text-navy hover:underline">
                {authorization.attorney.name}
              </Link>
            ) : (
              <span className="font-medium text-navy">{authorization.attorney.name}</span>
            )}
          </TableCell>
          <TableCell className="px-4 whitespace-normal text-ink-soft">
            {authorization.owner.name}
            <br />
            <span className="text-xs">{formatUnitLocation(scheme, authorization.property)}</span>
          </TableCell>
          <TableCell className="px-4 whitespace-normal text-ink-soft">
            {PROXY_SCOPE_LABELS[authorization.scope]}
            {authorization.scopeDetails && <span className="block text-xs">{authorization.scopeDetails}</span>}
          </TableCell>
          <TableCell className="px-4 text-ink-soft">
            {formatCalendarDate(authorization.validFrom)} – {formatCalendarDate(authorization.validUntil)}
          </TableCell>
          <TableCell className="px-4">
            <StatusPill {...PROXY_STATUS_LABELS[authorization.status]} />
          </TableCell>
          <TableCell className="px-4">
            <span className="flex gap-1">
              <a
                href={authorization.documentUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Ver el documento ${authorization.documentName}`}
                className="inline-flex size-8 items-center justify-center rounded-md text-ink-soft hover:bg-subtle hover:text-navy"
              >
                <FileText className="size-4" aria-hidden="true" />
              </a>
              {authorization.status !== "REVOKED" && authorization.status !== "EXPIRED" && (
                <RevokeProxyButton authorization={authorization} />
              )}
            </span>
          </TableCell>
        </TableRow>
      ))}
    </TableCard>
  );
}

import { FileSignature } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { EmptyState, TableCard } from "@/components/shared/table-card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import { SESSION_ROLE_LABELS, SIGNER_ANSWER_LABELS } from "../content/council-session-labels";
import type { Signer } from "../types/council-sessions.types";
import { ResendSignatureButton } from "./resend-signature-button";

const COLUMNS = ["Firmante", "Rol en la sesión", "Respuesta", "Comentario", "Fecha"] as const;

interface SignersTableProps {
  sessionId: string;
  signers: Signer[];
  /** Reenviar solo con la gestión de sesiones y mientras se recogen firmas. */
  canResend: boolean;
}

/** Quién firmó, quién no y quién no ha respondido. */
export function SignersTable({ sessionId, signers, canResend }: SignersTableProps) {
  if (signers.length === 0) {
    return <EmptyState icon={FileSignature} title="Sin firmantes" description="El acta no se ha enviado a firma." />;
  }
  const columns = canResend ? [...COLUMNS, "Acciones"] : COLUMNS;

  return (
    <TableCard columns={columns}>
      {signers.map((signer) => (
        <TableRow key={signer.id}>
          <TableCell className="px-4">
            <span className="flex flex-col">
              <span className="font-medium text-navy">{signer.memberName}</span>
              <span className="text-xs text-ink-soft">{signer.memberEmail}</span>
            </span>
          </TableCell>
          <TableCell className="px-4">{SESSION_ROLE_LABELS[signer.sessionRole]}</TableCell>
          <TableCell className="px-4">
            <span className="flex flex-col items-start gap-1">
              <StatusPill {...SIGNER_ANSWER_LABELS[signer.answer]} />
              {signer.answer === "SIGNED" && (
                <span className="text-xs text-ink-soft">
                  {signer.withSignatureImage ? "Con imagen de firma" : "Solo texto"}
                </span>
              )}
            </span>
          </TableCell>
          <TableCell className="max-w-xs whitespace-normal px-4 text-ink-soft">{signer.comment ?? "—"}</TableCell>
          <TableCell className="px-4 text-ink-soft">{formatDateTime(signer.answeredAt)}</TableCell>
          {canResend && (
            <TableCell className="px-4">
              {signer.answer === "PENDING" && <ResendSignatureButton sessionId={sessionId} signer={signer} />}
            </TableCell>
          )}
        </TableRow>
      ))}
    </TableCard>
  );
}

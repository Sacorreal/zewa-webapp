"use client";

import { FileSignature, ImageIcon, UserCheck } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { StatusPill } from "@/components/shared/status-pill";
import { Button } from "@/components/ui/button";
import { RESPONSE_LABELS, SESSION_ROLE_LABELS } from "../content/council-session-labels";
import { useRequestSignatures } from "../hooks/use-council-sessions.hooks";
import type { SessionRole, SignatureCandidate } from "../types/council-sessions.types";
import { type SignatureRequestInput, signatureRequestSchema } from "../validations/council-session.schema";
import { SessionRoleSelect } from "./session-role-select";

interface Selection {
  included: boolean;
  sessionRole: SessionRole;
}

const initialSelection = (candidates: SignatureCandidate[]) =>
  Object.fromEntries(
    candidates.map((candidate) => [
      candidate.councilMemberId,
      { included: candidate.preselected, sessionRole: candidate.suggestedSessionRole },
    ]),
  ) as Record<string, Selection>;

/**
 * Elige a quién pedir la firma del acta (los ausentes se desmarcan) y con qué
 * rol en esta sesión: exactamente un Presidente y un Secretario, el resto
 * Consejeros. Al enviar, el acta y la lista de firmantes quedan fijas.
 */
export function SignatureRequestForm({
  sessionId,
  candidates,
}: {
  sessionId: string;
  candidates: SignatureCandidate[];
}) {
  const [selection, setSelection] = useState(() => initialSelection(candidates));
  const [validationError, setValidationError] = useState<string>();
  const [confirming, setConfirming] = useState<SignatureRequestInput | null>(null);
  const request = useRequestSignatures(sessionId);

  const update = (id: string, change: Partial<Selection>) => {
    setValidationError(undefined);
    setSelection((current) => ({ ...current, [id]: { ...current[id], ...change } }));
  };

  const submit = () => {
    const parsed = signatureRequestSchema.safeParse({
      signers: candidates
        .filter(({ councilMemberId }) => selection[councilMemberId]?.included)
        .map(({ councilMemberId }) => ({ councilMemberId, sessionRole: selection[councilMemberId].sessionRole })),
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message);
      return;
    }
    setConfirming(parsed.data);
  };

  if (candidates.length === 0) {
    return (
      <p className="rounded-card border border-line bg-subtle px-4 py-3 text-sm text-ink-soft">
        El consejo no tiene miembros que hayan aceptado su nombramiento: no hay a quién pedir la firma.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <p className="text-sm text-ink-soft">
        Marca a quienes firmarán el acta (desmarca a quienes no asistieron) e indica el rol que ocuparon en esta
        sesión. Debe haber un Presidente y un Secretario; el resto firma como Consejero.
      </p>
      <FormAlert message={validationError ?? request.error?.message} />
      <ul className="flex flex-col divide-y divide-line">
        {candidates.map((candidate) => {
          const current = selection[candidate.councilMemberId];
          const checkboxId = `signer-${candidate.councilMemberId}`;
          return (
            <li key={candidate.councilMemberId} className="flex flex-wrap items-center gap-3 py-3">
              <input
                type="checkbox"
                id={checkboxId}
                className="size-4 shrink-0 accent-petrol"
                checked={current.included}
                disabled={request.isPending}
                onChange={(event) => update(candidate.councilMemberId, { included: event.target.checked })}
              />
              <label htmlFor={checkboxId} className="flex min-w-48 flex-1 flex-col">
                <span className="font-medium text-navy">{candidate.memberName}</span>
                <span className="text-xs text-ink-soft">{candidate.memberEmail}</span>
              </label>
              <span className="flex flex-wrap items-center gap-2 text-xs text-ink-soft">
                {candidate.attendance && <StatusPill {...RESPONSE_LABELS[candidate.attendance]} />}
                <span className="flex items-center gap-1" title="Cuenta en la plataforma">
                  <UserCheck className="size-3.5" aria-hidden="true" />
                  {candidate.hasActiveAccount ? "Cuenta activa" : "Sin cuenta activa"}
                </span>
                <span className="flex items-center gap-1" title="Imagen de firma registrada">
                  <ImageIcon className="size-3.5" aria-hidden="true" />
                  {candidate.hasSignature ? "Con firma registrada" : "Sin firma registrada"}
                </span>
              </span>
              <div className="w-44">
                <SessionRoleSelect
                  id={`${checkboxId}-role`}
                  value={current.sessionRole}
                  onChange={(sessionRole) => update(candidate.councilMemberId, { sessionRole })}
                  disabled={!current.included || request.isPending}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <Button onClick={submit} disabled={request.isPending} className="w-fit">
        <FileSignature data-icon="inline-start" aria-hidden="true" />
        Enviar a firma
      </Button>
      <ConfirmationDialog
        open={confirming !== null}
        onOpenChange={(open) => !open && setConfirming(null)}
        title="Enviar el acta a firma"
        description={`Se enviará el acta a ${confirming?.signers.length ?? 0} firmantes: ${describeSigners(
          confirming,
          candidates,
        )}. Desde ahora el acta y la lista de firmantes no se podrán cambiar.`}
        confirmLabel="Enviar a firma"
        pending={request.isPending}
        onConfirm={() => confirming && request.mutate(confirming, { onSettled: () => setConfirming(null) })}
      />
    </div>
  );
}

function describeSigners(input: SignatureRequestInput | null, candidates: SignatureCandidate[]): string {
  if (!input) return "";
  const names = new Map(candidates.map(({ councilMemberId, memberName }) => [councilMemberId, memberName]));
  return input.signers
    .map(({ councilMemberId, sessionRole }) => `${names.get(councilMemberId)} (${SESSION_ROLE_LABELS[sessionRole]})`)
    .join(", ");
}

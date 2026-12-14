/* eslint-disable @next/next/no-img-element -- URL prefirmada temporal del storage */
"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import { SIGNATURE_ACCEPT_ATTRIBUTE, signatureFileField } from "@/lib/validation/signature";
import { signedByText } from "../content/member-profile-labels";
import { useRemoveMySignature, useUploadMySignature } from "../hooks/use-member-profile.hooks";
import type { MemberSignature } from "../types/member-profile.types";
import { ProfileCard } from "./profile-card";

interface MemberSignatureCardProps {
  signature: MemberSignature;
  /** Nombre con el que aparece en la hoja de firmas. */
  signerName: string;
}

const INPUT_ID = "member-signature-file";

/**
 * Firma opcional: la hoja de firmas de las actas usa esta imagen; sin ella,
 * muestra solo el texto «Firmado electrónicamente por…».
 */
export function MemberSignatureCard({ signature, signerName }: MemberSignatureCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const upload = useUploadMySignature();
  const remove = useRemoveMySignature();
  const pending = upload.isPending || remove.isPending;
  const hasSignature = Boolean(signature.url);

  function handleFile(file: File | undefined) {
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    const parsed = signatureFileField.safeParse(file);
    if (!parsed.success) {
      setFileError(parsed.error.issues[0]?.message ?? "La imagen no es válida.");
      return;
    }
    setFileError(null);
    upload.mutate(parsed.data);
  }

  return (
    <ProfileCard
      title="Firma"
      description="Opcional. Es la imagen que aparece en la hoja de firmas de las actas del consejo que firmes. Usa un PNG de hasta 1 MB, idealmente con fondo transparente o blanco."
    >
      <FormAlert message={fileError} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-28 w-full max-w-xs shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-subtle p-3">
          {signature.url ? (
            <img src={signature.url} alt="Tu firma registrada" className="max-h-full max-w-full object-contain" />
          ) : (
            <p className="text-center text-sm text-ink-soft">Sin firma registrada</p>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-soft">
            {hasSignature
              ? "Si la cambias, las actas ya firmadas conservan la firma con la que se firmaron."
              : `Sin imagen, la hoja de firmas muestra solo el texto «${signedByText(signerName)}» con tu rol, la fecha y la hora.`}
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              id={INPUT_ID}
              type="file"
              accept={SIGNATURE_ACCEPT_ATTRIBUTE}
              className="sr-only"
              disabled={pending}
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <Button type="button" variant="outline" size="sm" disabled={pending} onClick={() => inputRef.current?.click()}>
              <ImagePlus data-icon="inline-start" aria-hidden="true" />
              {upload.isPending ? "Guardando…" : hasSignature ? "Reemplazar firma" : "Cargar firma"}
            </Button>
            {hasSignature && (
              <Button type="button" variant="ghost" size="sm" disabled={pending} onClick={() => setConfirmingRemoval(true)}>
                <Trash2 data-icon="inline-start" aria-hidden="true" />
                Quitar
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfirmationDialog
        open={confirmingRemoval}
        onOpenChange={setConfirmingRemoval}
        title="¿Quitar tu firma?"
        description="Las actas que firmes después mostrarán solo el texto «Firmado electrónicamente por…». Las ya firmadas no cambian."
        confirmLabel="Quitar firma"
        tone="destructive"
        pending={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => setConfirmingRemoval(false) })}
      />
    </ProfileCard>
  );
}

"use client";

import { CircleCheck, Download } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import { loginHref } from "@/domains/tenant-auth/content/login-modes";
import { formatDateTime } from "@/lib/format";
import { SESSION_KIND_LABELS, SESSION_ROLE_LABELS, SIGNER_ANSWER_LABELS } from "../content/council-session-labels";
import { useAnswerMinutesSignature } from "../hooks/use-council-sessions.hooks";
import type { MinutesSignaturePreview, SignerAnswer } from "../types/council-sessions.types";
import { MinutesSignatureForm } from "./minutes-signature-form";

interface MinutesSignaturePanelProps {
  token: string;
  preview: MinutesSignaturePreview;
}

/** Datos de la sesión, el acta y la respuesta a la solicitud de firma desde el enlace del correo. */
export function MinutesSignaturePanel({ token, preview }: MinutesSignaturePanelProps) {
  const answer = useAnswerMinutesSignature();
  const recorded = answer.isSuccess
    ? { answer: answer.data.answer, answeredAt: answer.data.answeredAt }
    : preview.answer !== "PENDING"
      ? { answer: preview.answer, answeredAt: preview.answeredAt }
      : null;

  return (
    <div className="flex flex-col gap-5">
      <dl className="grid gap-3 rounded-card border border-line bg-subtle p-4 text-sm sm:grid-cols-2">
        <Detail label="Acta">{preview.minutesCode}</Detail>
        <Detail label="Tu rol en la sesión">{SESSION_ROLE_LABELS[preview.sessionRole]}</Detail>
        <Detail label="Sesión">{SESSION_KIND_LABELS[preview.kind]}</Detail>
        <Detail label="Fecha y hora">{formatDateTime(preview.heldAt)}</Detail>
      </dl>

      <div className="flex flex-col gap-2">
        <iframe
          src={preview.minutesUrl}
          title={`Acta ${preview.minutesCode}`}
          className="h-96 w-full rounded-card border border-line"
        />
        <a
          href={preview.minutesUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
        >
          <Download className="size-4" aria-hidden="true" />
          Descargar el acta ({preview.minutesFileName})
        </a>
      </div>

      {recorded ? (
        <RecordedAnswer answer={recorded.answer} answeredAt={recorded.answeredAt} />
      ) : (
        <MinutesSignatureForm
          idPrefix="minutes-signature"
          memberName={preview.memberName}
          signaturePreviewUrl={preview.signaturePreviewUrl}
          profileHref={loginHref("residente")}
          pending={answer.isPending}
          error={answer.error?.message}
          onSubmit={(values) => answer.mutate({ ...values, token })}
        />
      )}
    </div>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-ink-soft">{label}</dt>
      <dd className="font-medium text-navy">{children}</dd>
    </div>
  );
}

function RecordedAnswer({ answer, answeredAt }: { answer: SignerAnswer; answeredAt: string | null }) {
  return (
    <div className="flex items-start gap-3 text-sm text-ink" role="status">
      <CircleCheck className="mt-0.5 size-5 shrink-0 text-petrol" aria-hidden="true" />
      <div className="flex flex-col gap-1">
        <p className="flex flex-wrap items-center gap-2 font-medium text-navy">
          Tu respuesta quedó registrada: <StatusPill {...SIGNER_ANSWER_LABELS[answer]} />
        </p>
        {answeredAt && <p>{formatDateTime(answeredAt)}</p>}
        <p>Te enviamos una constancia por correo. Cuando todos respondan, recibirás el acta con la hoja de firmas.</p>
      </div>
    </div>
  );
}

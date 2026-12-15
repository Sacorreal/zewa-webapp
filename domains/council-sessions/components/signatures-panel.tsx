import { CircleCheck, FileSignature } from "lucide-react";
import { SectionHeader } from "@/components/layout/section-header";
import type { CouncilSessionDetail, SignatureCandidate } from "../types/council-sessions.types";
import { MySignaturePanel } from "./my-signature-panel";
import { SignatureRequestForm } from "./signature-request-form";
import { SignersTable } from "./signers-table";

interface SignaturesPanelProps {
  session: CouncilSessionDetail;
  canManage: boolean;
  /** Candidatos a firmar; solo se cargan si el acta se puede enviar a firma. */
  candidates: SignatureCandidate[] | null;
  /** Vista previa de la firma registrada de quien consulta (si es firmante y la tiene). */
  mySignaturePreviewUrl: string | null;
}

/** Etapa «Firmas»: envío del acta a firma, respuesta propia y estado de cada firmante. */
export function SignaturesPanel({ session, canManage, candidates, mySignaturePreviewUrl }: SignaturesPanelProps) {
  const collecting = session.status === "COLLECTING_SIGNATURES";
  const { signatures } = session;

  return (
    <section className="flex flex-col gap-4">
      <SectionHeader
        title="Firmas"
        description={
          signatures
            ? `${signatures.signed} firmaron, ${signatures.notSigned} no firmaron y ${signatures.pending} sin responder.`
            : "Cuando el acta esté cargada, el Consejo la envía a firma."
        }
      />
      <SignaturesStage
        session={session}
        canManage={canManage}
        candidates={candidates}
        mySignaturePreviewUrl={mySignaturePreviewUrl}
      />
      {session.signers.length > 0 && (
        <SignersTable sessionId={session.id} signers={session.signers} canResend={canManage && collecting} />
      )}
      {collecting && session.allSignaturesAnswered && (
        <Notice icon={CircleCheck}>
          Todos los firmantes respondieron. El acta queda lista para el cierre con la hoja de firmas.
        </Notice>
      )}
    </section>
  );
}

function SignaturesStage({ session, canManage, candidates, mySignaturePreviewUrl }: SignaturesPanelProps) {
  if (session.canRequestSignatures) {
    return canManage && candidates ? (
      <SignatureRequestForm sessionId={session.id} candidates={candidates} />
    ) : (
      <Notice icon={FileSignature}>El acta está cargada. Los miembros del Consejo la envían a firma.</Notice>
    );
  }
  if (session.status === "COLLECTING_SIGNATURES" && session.mySigner) {
    return (
      <MySignaturePanel
        sessionId={session.id}
        signer={session.mySigner}
        signaturePreviewUrl={mySignaturePreviewUrl}
      />
    );
  }
  if (!session.minutes) {
    return <Notice icon={FileSignature}>Las firmas se piden después de cargar el acta de la sesión.</Notice>;
  }
  return null;
}

function Notice({ icon: Icon, children }: { icon: typeof FileSignature; children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-3 rounded-card border border-line bg-subtle px-4 py-3 text-sm text-ink-soft">
      <Icon className="mt-0.5 size-4 shrink-0 text-petrol" aria-hidden="true" />
      {children}
    </p>
  );
}

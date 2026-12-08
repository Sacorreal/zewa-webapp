import { LinkIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicFormRoute } from "../services/public-case.actions";
import { getPublicCase } from "../services/public-case.actions";
import { PublicCaseHeader, PublicCaseView } from "./public-case-view";
import { PublicStatementForm } from "./public-statement-form";

export const publicCasePath = (token: string) => `/expedientes/${token}`;

const FORM_TITLES: Record<PublicFormRoute, string> = {
  defense: "Presentación de descargos",
  appeal: "Recurso de reposición",
};

function InvalidLink() {
  return (
    <div className="flex items-start gap-3 text-sm text-ink">
      <LinkIcon className="mt-0.5 size-4 shrink-0 text-mist" aria-hidden="true" />
      <p>Este enlace no es válido. Use el enlace del último correo que recibió sobre el expediente.</p>
    </div>
  );
}

async function PublicCaseContent({ params, form }: { params: Promise<{ token: string }>; form?: PublicFormRoute }) {
  const { token } = await params;
  const sanctionCase = await getPublicCase(token);
  if (!sanctionCase) return <InvalidLink />;
  if (!form) {
    return (
      <>
        <PublicCaseHeader sanctionCase={sanctionCase} title="Consulta del expediente" />
        <PublicCaseView sanctionCase={sanctionCase} basePath={publicCasePath(token)} />
      </>
    );
  }
  return (
    <>
      <PublicCaseHeader sanctionCase={sanctionCase} title={FORM_TITLES[form]} />
      <PublicStatementForm
        token={token}
        form={form}
        state={form === "defense" ? sanctionCase.defenseForm : sanctionCase.appealForm}
      />
      <Link href={publicCasePath(token)} className="w-fit text-sm text-petrol hover:underline">
        Consultar el expediente
      </Link>
    </>
  );
}

/** Página pública del expediente (consulta o uno de sus formularios). */
export function PublicCasePage(props: { params: Promise<{ token: string }>; form?: PublicFormRoute }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <PublicCaseContent {...props} />
    </Suspense>
  );
}

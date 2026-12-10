import Link from "next/link";
import { propertyRoute, TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatMonthlyFee } from "@/domains/properties/content/property-labels";
import { LEASED_WITHOUT_LESSEES_WARNING, RESPONDENT_CAPACITY_LABELS } from "../content/psc-labels";
import type { PscRespondents } from "../types/psc-case.types";

/** Responsables calculados desde el censo y cuota de la unidad: se fijan al citar. */
export function PscUnitSummary({
  propertyId,
  monthlyFee,
  respondents,
}: {
  propertyId: string;
  monthlyFee: number | null;
  respondents: PscRespondents;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-card bg-subtle px-4 py-3 text-sm">
      <p>
        <span className="font-medium text-navy">Cuota de expensa común: </span>
        {monthlyFee === null ? (
          <span className="text-warning-ink">
            sin registrar. Sin ella no se puede abrir el proceso.{" "}
            <Link href={propertyRoute(propertyId)} className="font-medium underline">
              Registrarla en la ficha del inmueble
            </Link>
          </span>
        ) : (
          formatMonthlyFee(monthlyFee)
        )}
      </p>
      <div>
        <p className="font-medium text-navy">{RESPONDENT_CAPACITY_LABELS[respondents.capacity]} (responsables)</p>
        {respondents.people.length > 0 ? (
          <ul className="mt-1 flex flex-col gap-0.5">
            {respondents.people.map((person) => (
              <li key={person.membershipId}>
                {person.name}
                {person.email && <span className="text-ink-soft"> · {person.email}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-warning-ink">
            El censo no tiene personas registradas para esta unidad.{" "}
            <Link href={TENANT_ROUTES.census} className="font-medium underline">
              Ir al censo
            </Link>
          </p>
        )}
        {respondents.warning === "LEASED_WITHOUT_LESSEES" && (
          <p className="mt-2 text-warning-ink">
            {LEASED_WITHOUT_LESSEES_WARNING}{" "}
            <Link href={TENANT_ROUTES.census} className="font-medium underline">
              Ir al censo
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

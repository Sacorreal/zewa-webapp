import { Building, CircleCheck, Hourglass, Percent } from "lucide-react";
import { StatCards } from "@/components/shared/stat-cards";
import { formatCoefficient } from "../content/property-labels";
import { getPropertiesSummary } from "../services/properties.actions";

/** Indicadores de inmuebles y censo del conjunto. */
export async function PropertiesSummaryCards() {
  const summary = await getPropertiesSummary();

  return (
    <StatCards
      items={[
        {
          key: "total",
          label: "Inmuebles registrados",
          value: summary.total,
          icon: Building,
          iconClass: "bg-navy text-white",
        },
        {
          key: "coefficient",
          label: "Suma de coeficientes",
          value: formatCoefficient(summary.coefficientTotal),
          icon: Percent,
          iconClass: "bg-subtle text-navy",
          hint:
            summary.total > 0 && Math.abs(summary.coefficientTotal - 100) > 0.0001
              ? "Debería sumar 100 %"
              : undefined,
        },
        {
          key: "pending",
          label: "Censo pendiente",
          value: summary.pending,
          icon: Hourglass,
          iconClass: "bg-warning-soft text-warning-ink",
          hint: summary.withoutOwners > 0 ? `${summary.withoutOwners} sin propietario` : undefined,
        },
        {
          key: "confirmed",
          label: "Censo confirmado",
          value: summary.confirmed,
          icon: CircleCheck,
          iconClass: "bg-sage text-petrol",
        },
      ]}
    />
  );
}

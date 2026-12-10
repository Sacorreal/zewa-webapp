import Link from "next/link";
import { PSC_REQUIREMENT_LINKS } from "../content/psc-labels";
import type { PscRequirements } from "../types/psc-case.types";

/** Configuración que falta para abrir procesos de convivencia, con dónde resolverla (CA-06). */
export function PscRequirementsNotice({ requirements }: { requirements: PscRequirements }) {
  if (requirements.ready) return null;
  return (
    <section
      role="alert"
      className="flex flex-col gap-2 rounded-card border border-warning-soft bg-warning-soft px-4 py-3 text-sm text-warning-ink"
    >
      <p className="font-medium">Antes de abrir un proceso de convivencia falta:</p>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        {requirements.missing.map(({ requirement, message }) => {
          const link = PSC_REQUIREMENT_LINKS[requirement];
          return (
            <li key={requirement}>
              {message}{" "}
              {link ? (
                <Link href={link.href} className="font-medium underline">
                  {link.label}
                </Link>
              ) : (
                requirement === "TENANT_CODE" && "Solicítala a ZEWA."
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

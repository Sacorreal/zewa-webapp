import Link from "next/link";
import { StatusPill } from "@/components/shared/status-pill";
import { COUNCIL_ROLE_LABELS, COUNCIL_STATUS_LABELS } from "@/domains/council/content/council-labels";
import {
  formatCoefficient,
  OCCUPANT_STATUS_LABELS,
  RELATION_LABELS,
} from "@/domains/properties/content/property-labels";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme } from "@/domains/property-structure/types/structure.types";
import { propertyRoute, TENANT_ROUTES } from "@/domains/tenant-dashboard/content/tenant-routes";
import { formatCalendarDate } from "@/lib/format";
import { PROXY_SCOPE_LABELS, PROXY_STATUS_LABELS } from "../content/members-labels";
import type { MemberDetail } from "../types/members.types";

function ComplementList({ title, empty, children }: { title: string; empty: boolean; children: React.ReactNode }) {
  if (empty) return null;
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-navy">{title}</h3>
      <ul className="flex flex-col divide-y divide-line rounded-card border border-line bg-white shadow-card">
        {children}
      </ul>
    </section>
  );
}

const ITEM = "flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm";

/**
 * Relaciones que respaldan los roles que gestionan otros módulos: inmuebles
 * del censo, cargo en el consejo y poderes recibidos (solo lectura).
 */
export function MemberComplements({ member, scheme }: { member: MemberDetail; scheme: UnitLocationScheme }) {
  const { occupancies, councilSeats, proxyAuthorizations } = member.complements;
  if (occupancies.length + councilSeats.length + proxyAuthorizations.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      <ComplementList title="Inmuebles en el censo" empty={occupancies.length === 0}>
        {occupancies.map(({ occupantId, relation, status, property }) => (
          <li key={occupantId} className={ITEM}>
            <Link href={propertyRoute(property.id)} className="font-medium text-navy hover:underline">
              {formatUnitLocation(scheme, property)}
            </Link>
            <span className="text-ink-soft">
              {RELATION_LABELS[relation].singular} · coeficiente {formatCoefficient(property.coefficient)}
            </span>
            <StatusPill {...OCCUPANT_STATUS_LABELS[status]} />
          </li>
        ))}
      </ComplementList>
      <ComplementList title="Consejo de administración" empty={councilSeats.length === 0}>
        {councilSeats.map((seat) => (
          <li key={seat.id} className={ITEM}>
            <Link href={TENANT_ROUTES.council} className="font-medium text-navy hover:underline">
              {COUNCIL_ROLE_LABELS[seat.role]} · {formatUnitLocation(scheme, seat.property)}
            </Link>
            <span className="text-ink-soft">
              {seat.termStartsOn ? `Desde ${formatCalendarDate(seat.termStartsOn)}` : "Sin aceptar"}
              {seat.termEndsOn && ` hasta ${formatCalendarDate(seat.termEndsOn)}`}
            </span>
            <StatusPill {...COUNCIL_STATUS_LABELS[seat.status]} />
          </li>
        ))}
      </ComplementList>
      <ComplementList title="Poderes recibidos" empty={proxyAuthorizations.length === 0}>
        {proxyAuthorizations.map((proxy) => (
          <li key={proxy.id} className={ITEM}>
            <span className="font-medium text-navy">
              {proxy.owner.name} · {formatUnitLocation(scheme, proxy.property)}
            </span>
            <span className="text-ink-soft">
              {PROXY_SCOPE_LABELS[proxy.scope]} · {formatCalendarDate(proxy.validFrom)} –{" "}
              {formatCalendarDate(proxy.validUntil)}
            </span>
            <StatusPill {...PROXY_STATUS_LABELS[proxy.status]} />
          </li>
        ))}
      </ComplementList>
    </div>
  );
}

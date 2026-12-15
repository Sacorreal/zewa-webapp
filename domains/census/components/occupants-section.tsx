import { Mail, Phone } from "lucide-react";
import { StatusPill } from "@/components/shared/status-pill";
import {
  OCCUPANT_STATUS_LABELS,
  RELATION_LABELS,
} from "@/domains/properties/content/property-labels";
import type { Occupant, PropertyRelation } from "@/domains/properties/types/property.types";
import {
  occupantDocument,
  occupantHouseholdFacts,
  occupantName,
  occupantPhones,
} from "../content/census-labels";
import { CopyOccupantsActions } from "./copy-occupants-actions";
import { OccupantFormDialog } from "./occupant-form-dialog";
import { RemoveOccupantButton } from "./remove-occupant-button";

interface OccupantsSectionProps {
  propertyId: string;
  relation: PropertyRelation;
  occupants: Occupant[];
  /** Mensaje en lugar del alta (p. ej. arrendatarios en un inmueble no arrendado). */
  lockedReason?: string;
  /** Personas del inmueble con otra relación que se registran aquí con un clic (p. ej. propietarios como residentes). */
  copyCandidates?: Occupant[];
}

/** Propietarios, arrendatarios o residentes de un inmueble, con alta, edición y retiro. */
export function OccupantsSection({
  propertyId,
  relation,
  occupants,
  lockedReason,
  copyCandidates = [],
}: OccupantsSectionProps) {
  const { plural } = RELATION_LABELS[relation];

  return (
    <section
      aria-labelledby={`occupants-${relation}`}
      className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={`occupants-${relation}`} className="type-h4 text-navy">
          {plural} <span className="text-ink-soft tabular-nums">({occupants.length})</span>
        </h2>
        {!lockedReason && (
          <OccupantFormDialog mode="create" propertyId={propertyId} relation={relation} />
        )}
      </div>

      {lockedReason ? (
        <p className="text-sm text-ink-soft">{lockedReason}</p>
      ) : (
        <CopyOccupantsActions propertyId={propertyId} relation={relation} candidates={copyCandidates} />
      )}

      {occupants.length === 0 && !lockedReason ? (
        <p className="text-sm text-ink-soft">Aún no hay {plural.toLowerCase()} registrados.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {occupants.map((occupant) => (
            <li key={occupant.id} className="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-navy">{occupantName(occupant)}</span>
                  <StatusPill {...OCCUPANT_STATUS_LABELS[occupant.status]} />
                </div>
                <span className="text-xs text-ink-soft tabular-nums">
                  {[occupantDocument(occupant), ...occupantHouseholdFacts(occupant)].join(" · ")}
                </span>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                  <span className="flex items-center gap-1">
                    <Mail className="size-3.5" aria-hidden="true" />
                    {occupant.email}
                  </span>
                  {occupantPhones(occupant).map((phone) => (
                    <span key={phone} className="flex items-center gap-1 tabular-nums">
                      <Phone className="size-3.5" aria-hidden="true" />
                      {phone}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-1">
                <OccupantFormDialog mode="edit" occupant={occupant} />
                <RemoveOccupantButton occupant={occupant} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

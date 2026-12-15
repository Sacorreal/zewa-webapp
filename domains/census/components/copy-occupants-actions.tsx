"use client";

import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RELATION_LABELS } from "@/domains/properties/content/property-labels";
import type { Occupant, PropertyRelation } from "@/domains/properties/types/property.types";
import { occupantName } from "../content/census-labels";
import { useCopyOccupantsAs } from "../hooks/use-occupant-mutations.hooks";

interface CopyOccupantsActionsProps {
  propertyId: string;
  /** Relación con la que se registran. */
  relation: PropertyRelation;
  /** Personas del inmueble que aún no tienen esa relación. */
  candidates: Occupant[];
}

/**
 * Registro con un clic de personas que ya están en el inmueble con otra
 * relación (p. ej. el propietario que reside en su unidad), copiando sus datos.
 * Con varias, ofrece una por una y todas a la vez.
 */
export function CopyOccupantsActions({ propertyId, relation, candidates }: CopyOccupantsActionsProps) {
  const copy = useCopyOccupantsAs(propertyId, relation);
  if (candidates.length === 0) return null;

  const source = RELATION_LABELS[candidates[0].relation].singular.toLowerCase();
  const target = RELATION_LABELS[relation].singular.toLowerCase();

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-dashed border-line bg-subtle p-3">
      <p className="text-xs text-ink-soft">
        Si algún {source} también vive en la unidad, regístralo como {target} con un clic: se
        copian sus datos del censo.
      </p>
      <div className="flex flex-wrap gap-2">
        {candidates.map((candidate) => (
          <Button
            key={candidate.id}
            variant="outline"
            size="sm"
            disabled={copy.isPending}
            onClick={() => copy.mutate([candidate])}
          >
            <Copy data-icon="inline-start" aria-hidden="true" />
            {occupantName(candidate)}
          </Button>
        ))}
        {candidates.length > 1 && (
          <Button size="sm" disabled={copy.isPending} onClick={() => copy.mutate(candidates)}>
            <Copy data-icon="inline-start" aria-hidden="true" />
            Todos ({candidates.length})
          </Button>
        )}
      </div>
    </div>
  );
}

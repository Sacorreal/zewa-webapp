import { BookOpen, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { citationReference } from "../content/fine-schedule-labels";
import type { VerifiedCitation } from "../types/fine-schedule.types";

/** Citas verificadas (documento, artículo, numeral, página y el texto citado). */
export function CitationList({
  citations,
  onRemove,
  empty,
}: {
  citations: readonly VerifiedCitation[];
  /** En el editor: las citas del agente se pueden quitar, no crear. */
  onRemove?: (index: number) => void;
  empty?: string;
}) {
  if (!citations.length) return empty ? <p className="text-xs text-ink-soft">{empty}</p> : null;
  return (
    <ul className="flex flex-col gap-1.5">
      {citations.map((citation, index) => (
        <li key={`${citation.documentLabel}-${index}`} className="flex items-start gap-2 text-xs text-ink-soft">
          <BookOpen className="mt-0.5 size-3.5 shrink-0 text-petrol" aria-hidden="true" />
          <span className="flex-1">
            <span className="font-medium text-navy">{citationReference(citation)}</span>
            {citation.excerpt && <span className="block italic">«{citation.excerpt}»</span>}
          </span>
          {onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Quitar la cita a ${citationReference(citation)}`}
              onClick={() => onRemove(index)}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}

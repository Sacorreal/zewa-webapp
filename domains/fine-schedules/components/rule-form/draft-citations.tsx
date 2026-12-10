"use client";

import { Controller, type FieldPath } from "react-hook-form";
import type { DraftControl } from "./draft-fields";
import type { VerifiedCitation } from "../../types/fine-schedule.types";
import type { FineRuleDraft } from "../../validations/fine-schedule.schema";
import { CitationList } from "../citation-list";

type CitationPath = Extract<
  FieldPath<FineRuleDraft>,
  "citations" | "conciliationCitations" | `modifiers.${number}.citations`
>;

/** Citas del agente en el formulario: se pueden quitar, no crear (solo valen las verificadas). */
export function DraftCitations({
  control,
  name,
  empty,
}: {
  control: DraftControl;
  name: CitationPath;
  empty?: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const citations = field.value as VerifiedCitation[];
        return (
          <CitationList
            citations={citations}
            empty={empty}
            onRemove={(index) => field.onChange(citations.filter((_, position) => position !== index))}
          />
        );
      }}
    />
  );
}

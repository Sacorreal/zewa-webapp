import type { Labeled } from "@/components/shared/status-pill";
import type { SanctionProcessStatus, SanctionProcessType } from "../types/sanction-process.types";

export interface SanctionTypeInfo {
  label: string;
  description: string;
}

export const SANCTION_TYPE_INFO: Record<SanctionProcessType, SanctionTypeInfo> = {
  PSC: {
    label: "Convivencia",
    description:
      "Presuntas faltas o incumplimientos al Reglamento de Propiedad Horizontal de la copropiedad.",
  },
  IPA: {
    label: "Incumplimiento Participación Asamblea",
    description:
      "Presunto incumplimiento de las condiciones de asistencia o participación en las asambleas generales de copropietarios.",
  },
};

/** «Convivencia (PSC)». */
export const sanctionTypeLabel = (type: SanctionProcessType) =>
  `${SANCTION_TYPE_INFO[type].label} (${type})`;

export const SANCTION_STATUS_LABELS: Record<SanctionProcessStatus, Labeled> = {
  OPEN: { label: "En trámite", tone: "warning" },
  CLOSED: { label: "Cerrado", tone: "success" },
};

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type Tone = "success" | "warning" | "danger" | "neutral";

/** Etiqueta y tono de un estado (catálogos de cada dominio). */
export interface Labeled {
  label: string;
  tone: Tone;
}

export const TONE_CLASSES: Record<Tone, string> = {
  success: "bg-sage text-petrol",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-subtle text-ink-soft",
};

export function StatusPill({ label, tone }: Labeled) {
  return <Badge className={cn("h-6 px-2.5", TONE_CLASSES[tone])}>{label}</Badge>;
}

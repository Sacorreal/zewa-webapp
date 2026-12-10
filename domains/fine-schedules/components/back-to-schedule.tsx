import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { fineScheduleRoute } from "@/domains/tenant-dashboard/content/tenant-routes";

/** Enlace de regreso a la tabla del alcance (conjunto o asamblea). */
export function BackToSchedule({ assemblyId }: { assemblyId: string | null }) {
  return (
    <Link
      href={fineScheduleRoute(assemblyId)}
      className="flex w-fit items-center gap-1 text-sm font-medium text-petrol hover:underline"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {assemblyId ? "Volver a la tabla de la asamblea" : "Volver a la tabla del conjunto"}
    </Link>
  );
}

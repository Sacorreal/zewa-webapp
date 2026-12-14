import { Fact } from "@/components/shared/fact";
import { COUNCIL_ROLE_LABELS } from "@/domains/council/content/council-labels";
import { formatCalendarDate } from "@/lib/format";
import type { CouncilSeat } from "../types/member-profile.types";
import { ProfileCard } from "./profile-card";

/** Cargo permanente en el consejo; en cada sesión el rol de firma puede ser otro. */
export function CouncilSeatCard({ seat }: { seat: CouncilSeat }) {
  return (
    <ProfileCard
      title="Consejo de administración"
      description="Tu cargo permanente en el consejo. En cada sesión se confirma el rol con el que firmas el acta."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <Fact label="Cargo">{COUNCIL_ROLE_LABELS[seat.role]}</Fact>
        <Fact label="Inicio del periodo">{seat.termStartsOn ? formatCalendarDate(seat.termStartsOn) : "Sin fecha"}</Fact>
        <Fact label="Fin del periodo">{seat.termEndsOn ? formatCalendarDate(seat.termEndsOn) : "Sin fecha definida"}</Fact>
      </div>
    </ProfileCard>
  );
}

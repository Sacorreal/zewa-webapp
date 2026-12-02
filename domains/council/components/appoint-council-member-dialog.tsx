"use client";

import { UserPlus } from "lucide-react";
import { useCallback, useState } from "react";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Input } from "@/components/ui/input";
import { todayInColombia } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PropertyUnitSelect } from "@/domains/property-structure/components/property-unit-select";
import type { UnitSelection } from "@/domains/property-structure/types/structure.types";
import { takenSingleSeats } from "../content/council-labels";
import { useAppointCouncilMember } from "../hooks/use-council.hooks";
import type { CouncilMember, CouncilRole } from "../types/council.types";
import { appointCouncilMemberSchema } from "../validations/council.schema";
import { CouncilCandidatesField } from "./council-candidates-field";
import { CouncilRoleSelect } from "./council-role-select";

interface AppointmentErrors {
  occupantId?: string;
  role?: string;
  termEndsOn?: string;
}

/**
 * Nombramiento de un miembro: unidad → propietario (si hay
 * varios) → rol. La persona recibe un correo para aceptar.
 */
export function AppointCouncilMemberDialog({ members }: { members: readonly CouncilMember[] }) {
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState<UnitSelection | null>(null);
  const [occupantId, setOccupantId] = useState<string | null>(null);
  const [role, setRole] = useState<CouncilRole | null>(null);
  const [termEndsOn, setTermEndsOn] = useState("");
  const [errors, setErrors] = useState<AppointmentErrors>({});
  const appoint = useAppointCouncilMember();
  const taken = takenSingleSeats(members);

  const chooseOwner = useCallback((next: string | null) => setOccupantId(next), []);

  function resetForm() {
    setUnit(null);
    setOccupantId(null);
    setRole(null);
    setTermEndsOn("");
    setErrors({});
    appoint.reset();
  }

  function changeOpen(next: boolean) {
    if (appoint.isPending) return;
    setOpen(next);
    if (!next) resetForm();
  }

  function chooseUnit(next: UnitSelection | null) {
    setUnit(next);
    setOccupantId(null);
  }

  function submit() {
    const parsed = appointCouncilMemberSchema.safeParse({ occupantId, role, termEndsOn });
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({
        occupantId: fields.occupantId?.[0],
        role: fields.role?.[0],
        termEndsOn: fields.termEndsOn?.[0],
      });
      return;
    }
    setErrors({});
    appoint.mutate(parsed.data, {
      onSuccess: () => {
        setOpen(false);
        resetForm();
      },
    });
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <UserPlus data-icon="inline-start" aria-hidden="true" />
        Nombrar miembro
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!appoint.isPending} className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Nombrar miembro del consejo</DialogTitle>
            <DialogDescription>
              Busca el inmueble, elige al propietario y su rol. El nombramiento queda en firme cuando la
              persona lo acepte desde el correo que le enviaremos.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <FormAlert message={appoint.error?.message} />
            <PropertyUnitSelect
              idPrefix="council-unit"
              value={unit}
              onChange={chooseUnit}
              disabled={appoint.isPending}
              error={!unit?.propertyId ? errors.occupantId : undefined}
            />
            {unit?.propertyId && (
              <CouncilCandidatesField
                propertyId={unit.propertyId}
                value={occupantId}
                onChange={chooseOwner}
                disabled={appoint.isPending}
                error={errors.occupantId}
              />
            )}
            <CouncilRoleSelect
              id="council-role"
              value={role}
              onChange={setRole}
              taken={taken}
              disabled={appoint.isPending}
              error={errors.role}
            />
            <FormField
              id="council-term-ends-on"
              label="Fin del periodo (opcional)"
              error={errors.termEndsOn}
              hint="El periodo empieza cuando la persona acepta. Al terminar, pierde el rol de consejero."
            >
              <Input
                {...fieldA11y(
                  "council-term-ends-on",
                  errors.termEndsOn,
                  "El periodo empieza cuando la persona acepta. Al terminar, pierde el rol de consejero.",
                )}
                type="date"
                min={todayInColombia()}
                value={termEndsOn}
                onChange={(event) => setTermEndsOn(event.target.value)}
                disabled={appoint.isPending}
              />
            </FormField>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={appoint.isPending} />}>
              Cancelar
            </DialogClose>
            <Button onClick={submit} disabled={appoint.isPending}>
              {appoint.isPending ? "Nombrando…" : "Nombrar y enviar correo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

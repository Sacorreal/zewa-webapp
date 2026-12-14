"use client";

import { CalendarClock } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCalendarDate, todayInColombia } from "@/lib/format";
import { useScheduleConciliationHearing } from "../../hooks/use-psc-conciliation.hooks";
import { conciliationHearingSchema } from "../../validations/psc-conciliation.schema";

type Errors = Partial<Record<"date" | "time" | "place", string>>;

/** El comité programa la audiencia (o la reprograma una vez): al confirmar sale la invitación. */
export function ConciliationHearingForm({
  processId,
  code,
  deadline,
  rescheduling,
}: {
  processId: string;
  code: string;
  deadline: string;
  rescheduling: boolean;
}) {
  const [values, setValues] = useState({ date: "", time: "", place: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);
  const schedule = useScheduleConciliationHearing(processId);
  const parsed = conciliationHearingSchema.safeParse(values);

  function review() {
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({ date: fields.date?.[0], time: fields.time?.[0], place: fields.place?.[0] });
      return;
    }
    setErrors({});
    setConfirming(true);
  }

  const set = (field: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [field]: event.target.value }));

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-navy">
        {rescheduling ? "Reprogramar la audiencia (una sola vez)" : "Programar la audiencia"}
      </h3>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField id="hearing-date" label="Fecha" error={errors.date} hint={`Antes del ${formatCalendarDate(deadline)}`}>
          <Input
            {...fieldA11y("hearing-date", errors.date)}
            type="date"
            min={todayInColombia()}
            max={deadline}
            value={values.date}
            onChange={set("date")}
          />
        </FormField>
        <FormField id="hearing-time" label="Hora" error={errors.time}>
          <Input {...fieldA11y("hearing-time", errors.time)} type="time" value={values.time} onChange={set("time")} />
        </FormField>
        <FormField id="hearing-place" label="Lugar o enlace" error={errors.place}>
          <Input {...fieldA11y("hearing-place", errors.place)} value={values.place} onChange={set("place")} />
        </FormField>
      </div>
      <Button className="w-fit" variant={rescheduling ? "outline" : "default"} onClick={review}>
        <CalendarClock className="size-4" aria-hidden="true" />
        {rescheduling ? "Reprogramar y reenviar invitación" : "Programar y enviar invitación"}
      </Button>
      <ConfirmationDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Audiencia de conciliación de ${code}`}
        description={
          rescheduling
            ? "Se expide una nueva invitación y se envía a las partes; los enlaces de renuncia anteriores dejan de servir. No se puede volver a reprogramar."
            : "Se expide la invitación y se envía a los responsables (con su enlace de renuncia) y a la parte afectada, si la hay."
        }
        confirmLabel="Enviar invitación"
        pending={schedule.isPending}
        onConfirm={() =>
          parsed.success &&
          schedule.mutate(parsed.data, {
            onSettled: () => setConfirming(false),
            onSuccess: () => setValues({ date: "", time: "", place: "" }),
          })
        }
      />
    </div>
  );
}

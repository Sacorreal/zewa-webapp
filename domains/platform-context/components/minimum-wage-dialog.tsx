"use client";

import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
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
import { Input } from "@/components/ui/input";
import { useSetMinimumWage } from "../hooks/use-minimum-wages.hooks";
import type { MinimumWage } from "../types/minimum-wage.types";
import { MINIMUM_WAGE_LIMITS, minimumWageSchema } from "../validations/minimum-wage.schema";

const FORM_ID = "minimum-wage-form";
const AMOUNT_HINT = "Valor mensual en pesos, sin decimales (p. ej. 1.750.905).";

type FieldErrors = Partial<Record<"year" | "amount", string>>;

/** Registra el SMMLV de un año nuevo o corrige el de un año ya registrado (`current`). */
export function MinimumWageDialog({ current, suggestedYear }: { current?: MinimumWage; suggestedYear: number }) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(String(current?.year ?? suggestedYear));
  const [amount, setAmount] = useState(current ? String(current.amount) : "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const save = useSetMinimumWage();

  function changeOpen(next: boolean) {
    if (save.isPending) return;
    setOpen(next);
    if (!next) {
      setYear(String(current?.year ?? suggestedYear));
      setAmount(current ? String(current.amount) : "");
      setErrors({});
      save.reset();
    }
  }

  function submit() {
    const parsed = minimumWageSchema.safeParse({ year, amount });
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({ year: fields.year?.[0], amount: fields.amount?.[0] });
      return;
    }
    setErrors({});
    save.mutate(parsed.data, { onSuccess: () => setOpen(false) });
  }

  return (
    <>
      {current ? (
        <Button variant="ghost" size="icon-sm" aria-label={`Corregir el SMMLV de ${current.year}`} onClick={() => setOpen(true)}>
          <Pencil aria-hidden="true" />
        </Button>
      ) : (
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus aria-hidden="true" />
          Registrar año
        </Button>
      )}
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!save.isPending}>
          <DialogHeader>
            <DialogTitle>{current ? `SMMLV de ${current.year}` : "Registrar SMMLV"}</DialogTitle>
            <DialogDescription>
              El tasador lo usa en las reglas expresadas en salarios mínimos, con el valor del año en que se impone la
              multa. Las multas ya fijadas conservan el valor con el que se tasaron.
            </DialogDescription>
          </DialogHeader>
          <form
            id={FORM_ID}
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <FormAlert message={save.error?.message} />
            <FormField id={`${FORM_ID}-year`} label="Año" error={errors.year}>
              <Input
                {...fieldA11y(`${FORM_ID}-year`, errors.year)}
                type="number"
                inputMode="numeric"
                min={MINIMUM_WAGE_LIMITS.minYear}
                max={MINIMUM_WAGE_LIMITS.maxYear}
                value={year}
                onChange={(event) => setYear(event.target.value)}
                disabled={save.isPending || Boolean(current)}
              />
            </FormField>
            <FormField id={`${FORM_ID}-amount`} label="Salario mínimo mensual" error={errors.amount} hint={AMOUNT_HINT}>
              <Input
                {...fieldA11y(`${FORM_ID}-amount`, errors.amount, AMOUNT_HINT)}
                inputMode="numeric"
                placeholder="1.750.905"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={save.isPending}
              />
            </FormField>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={save.isPending} />}>Cancelar</DialogClose>
            <Button type="submit" form={FORM_ID} disabled={save.isPending}>
              {save.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

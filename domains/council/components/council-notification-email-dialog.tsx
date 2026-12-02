"use client";

import { Pencil } from "lucide-react";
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
import { useUpdateCouncilSettings } from "../hooks/use-council.hooks";
import { councilSettingsSchema } from "../validations/council.schema";

const FIELD_ID = "council-notification-email";
const HINT = "Déjalo vacío para quitarlo.";

/** Registra, cambia o quita el correo colectivo del consejo. */
export function CouncilNotificationEmailDialog({ current }: { current: string | null }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(current ?? "");
  const [error, setError] = useState<string>();
  const update = useUpdateCouncilSettings();

  function changeOpen(next: boolean) {
    if (update.isPending) return;
    setOpen(next);
    if (!next) {
      setValue(current ?? "");
      setError(undefined);
      update.reset();
    }
  }

  function submit() {
    const parsed = councilSettingsSchema.safeParse({ notificationEmail: value });
    if (!parsed.success) {
      setError(parsed.error.flatten().fieldErrors.notificationEmail?.[0]);
      return;
    }
    setError(undefined);
    update.mutate(parsed.data, { onSuccess: () => setOpen(false) });
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Pencil aria-hidden="true" />
        {current ? "Cambiar correo" : "Registrar correo"}
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!update.isPending}>
          <DialogHeader>
            <DialogTitle>Correo de notificaciones del consejo</DialogTitle>
            <DialogDescription>
              Usa una lista o un buzón compartido por todo el consejo. Le enviaremos un correo de confirmación.
            </DialogDescription>
          </DialogHeader>
          <form
            id={`${FIELD_ID}-form`}
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <FormAlert message={update.error?.message} />
            <FormField id={FIELD_ID} label="Correo electrónico" error={error} hint={HINT}>
              <Input
                {...fieldA11y(FIELD_ID, error, HINT)}
                type="email"
                autoComplete="email"
                placeholder="consejo@miconjunto.com"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                disabled={update.isPending}
              />
            </FormField>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={update.isPending} />}>
              Cancelar
            </DialogClose>
            <Button type="submit" form={`${FIELD_ID}-form`} disabled={update.isPending}>
              {update.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

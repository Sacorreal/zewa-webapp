"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { NitInput } from "@/components/shared/nit-input";
import { Button } from "@/components/ui/button";
import { useAdministratorResetRequest } from "../hooks/use-password-recovery.hooks";
import {
  type AdministratorResetRequestInput,
  administratorResetRequestSchema,
} from "../validations/password-recovery.schema";
import { BackToLoginLink } from "./back-to-login-link";
import { RecoveryRequestSent } from "./recovery-request-sent";

const MODE = "administrador";

export function AdministratorRecoveryForm() {
  const request = useAdministratorResetRequest();
  const { control, handleSubmit } = useForm<AdministratorResetRequestInput>({
    resolver: zodResolver(administratorResetRequestSchema),
    defaultValues: { nit: "" },
  });

  if (request.data) return <RecoveryRequestSent message={request.data} mode={MODE} />;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => request.mutate(values))}
      className="flex flex-col gap-5"
    >
      <FormAlert message={request.error?.message} />

      <Controller
        control={control}
        name="nit"
        render={({ field, fieldState }) => (
          <NitInput
            id="recovery-nit"
            label="NIT del conjunto"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="username"
            autoFocus
          />
        )}
      />

      <Button type="submit" size="lg" disabled={request.isPending}>
        {request.isPending ? "Enviando…" : "Enviar enlace"}
      </Button>

      <BackToLoginLink mode={MODE} />
    </form>
  );
}

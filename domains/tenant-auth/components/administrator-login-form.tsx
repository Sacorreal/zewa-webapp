"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { NitInput } from "@/components/shared/nit-input";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { useResetOnHide } from "@/lib/hooks/use-reset-on-hide";
import { useAdministratorLogin } from "../hooks/use-tenant-auth.hooks";
import {
  type AdministratorLoginInput,
  administratorLoginSchema,
} from "../validations/administrator-login.schema";
import { ForgotPasswordLink } from "./forgot-password-link";

export function AdministratorLoginForm() {
  const login = useAdministratorLogin();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdministratorLoginInput>({
    resolver: zodResolver(administratorLoginSchema),
    defaultValues: { nit: "", password: "" },
  });

  useResetOnHide(() => {
    reset();
    login.reset();
  });

  const pending = login.isPending || login.isSuccess;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => login.mutate(values))}
      className="flex flex-col gap-5"
    >
      <FormAlert message={login.error?.message} />

      <Controller
        control={control}
        name="nit"
        render={({ field, fieldState }) => (
          <NitInput
            id="nit"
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

      <FormField id="admin-password" label="Contraseña" error={errors.password?.message}>
        <PasswordInput
          {...fieldA11y("admin-password", errors.password?.message)}
          autoComplete="current-password"
          {...register("password")}
        />
      </FormField>

      <ForgotPasswordLink mode="administrador" />

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar como administrador"}
      </Button>
    </form>
  );
}

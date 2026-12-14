"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { NewPasswordFields } from "@/components/shared/new-password-fields";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { useChangeMyPassword } from "../hooks/use-member-profile.hooks";
import { type ChangePasswordInput, changePasswordSchema } from "../validations/member-profile.schema";
import { ProfileCard } from "./profile-card";

const CURRENT_ID = "currentPassword";
const EMPTY: ChangePasswordInput = { currentPassword: "", password: "", confirmPassword: "" };

/** Cambio de contraseña con la actual; zewa-api cierra las sesiones de los demás dispositivos. */
export function ChangePasswordForm() {
  const change = useChangeMyPassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });
  const currentError = errors.currentPassword?.message;

  return (
    <ProfileCard
      title="Contraseña"
      description="Al cambiarla, cerramos tu sesión en los demás dispositivos. En este seguirás conectado."
    >
      <form
        noValidate
        onSubmit={handleSubmit(({ currentPassword, password }) =>
          change.mutate({ currentPassword, newPassword: password }, { onSuccess: () => reset(EMPTY) }),
        )}
        className="flex max-w-md flex-col gap-4"
      >
        <FormAlert message={change.error?.message} />
        <FormField id={CURRENT_ID} label="Contraseña actual" error={currentError}>
          <PasswordInput
            {...fieldA11y(CURRENT_ID, currentError)}
            autoComplete="current-password"
            {...register("currentPassword")}
          />
        </FormField>
        <NewPasswordFields register={register} errors={errors} passwordLabel="Contraseña nueva" />
        <div>
          <Button type="submit" disabled={change.isPending}>
            {change.isPending ? "Guardando…" : "Cambiar contraseña"}
          </Button>
        </div>
      </form>
    </ProfileCard>
  );
}

"use client";

import type { FieldErrors, Path, UseFormRegister } from "react-hook-form";
import { NEW_PASSWORD_HINT, type SetPasswordInput } from "@/lib/validation/password";
import { FormField, fieldA11y } from "./form-field";
import { PasswordInput } from "./password-input";

/** Admite formularios con más campos (p. ej. la contraseña actual) además de los dos de la nueva. */
interface NewPasswordFieldsProps<T extends SetPasswordInput> {
  register: UseFormRegister<T>;
  errors: FieldErrors<SetPasswordInput>;
  passwordLabel?: string;
}

const PASSWORD = "password";
const CONFIRM_PASSWORD = "confirmPassword";

/** Contraseña nueva y su confirmación (activación, recuperación y cambio con sesión). */
export function NewPasswordFields<T extends SetPasswordInput>({
  register,
  errors,
  passwordLabel = "Contraseña",
}: NewPasswordFieldsProps<T>) {
  return (
    <>
      <FormField
        id="password"
        label={passwordLabel}
        error={errors.password?.message}
        hint={NEW_PASSWORD_HINT}
      >
        <PasswordInput
          {...fieldA11y("password", errors.password?.message, NEW_PASSWORD_HINT)}
          autoComplete="new-password"
          {...register(PASSWORD as Path<T>)}
        />
      </FormField>
      <FormField
        id="confirmPassword"
        label="Confirmar contraseña"
        error={errors.confirmPassword?.message}
      >
        <PasswordInput
          {...fieldA11y("confirmPassword", errors.confirmPassword?.message)}
          autoComplete="new-password"
          {...register(CONFIRM_PASSWORD as Path<T>)}
        />
      </FormField>
    </>
  );
}

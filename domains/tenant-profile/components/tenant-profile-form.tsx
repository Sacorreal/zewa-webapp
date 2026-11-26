"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { FormSection } from "@/components/shared/form-layout";
import { LogoField } from "@/components/shared/logo-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateTenantProfile } from "../hooks/use-update-tenant-profile.hooks";
import type { TenantProfile } from "../types/tenant-profile.types";
import {
  TENANT_PROFILE_LIMITS,
  type TenantProfileInput,
  tenantProfileSchema,
} from "../validations/tenant-profile.schema";

const TAX_ID_HINT = "Identifica al conjunto al iniciar sesión. Para cambiarlo, contacta a ZEWA.";

function toFormValues(profile: TenantProfile): TenantProfileInput {
  return {
    name: profile.name,
    address: profile.address ?? "",
    city: profile.city ?? "",
    phone: profile.phone ?? "",
    contactEmail: profile.contactEmail ?? "",
    logo: undefined,
    removeLogo: false,
  };
}

export function TenantProfileForm({ profile: initialProfile }: { profile: TenantProfile }) {
  const [profile, setProfile] = useState(initialProfile);
  const update = useUpdateTenantProfile();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm<TenantProfileInput>({
    resolver: zodResolver(tenantProfileSchema),
    defaultValues: toFormValues(profile),
  });
  const removeLogo = useWatch({ control, name: "removeLogo" });

  function submit(values: TenantProfileInput) {
    update.mutate(values, {
      onSuccess: (saved) => {
        setProfile(saved);
        reset(toFormValues(saved));
      },
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
      <FormAlert message={update.error?.message} />

      <FormSection title="Identificación">
        <FormField id="name" label="Nombre del conjunto" error={errors.name?.message}>
          <Input
            {...fieldA11y("name", errors.name?.message)}
            maxLength={TENANT_PROFILE_LIMITS.name}
            autoComplete="organization"
            {...register("name")}
          />
        </FormField>
        <FormField id="taxId" label="NIT" hint={TAX_ID_HINT}>
          <Input {...fieldA11y("taxId", undefined, TAX_ID_HINT)} value={profile.taxId} readOnly disabled />
        </FormField>
        <Controller
          control={control}
          name="logo"
          render={({ field, fieldState }) => (
            <LogoField
              file={field.value}
              onFileChange={(file) => {
                field.onChange(file);
                if (file) setValue("removeLogo", false, { shouldDirty: true });
              }}
              currentUrl={profile.logoUrl}
              removed={removeLogo}
              onRemove={() => setValue("removeLogo", true, { shouldDirty: true })}
              error={fieldState.error?.message}
              disabled={update.isPending}
            />
          )}
        />
      </FormSection>

      <FormSection title="Ubicación y contacto">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="address" label="Dirección" error={errors.address?.message}>
            <Input
              {...fieldA11y("address", errors.address?.message)}
              maxLength={TENANT_PROFILE_LIMITS.address}
              autoComplete="street-address"
              {...register("address")}
            />
          </FormField>
          <FormField id="city" label="Ciudad" error={errors.city?.message}>
            <Input
              {...fieldA11y("city", errors.city?.message)}
              maxLength={TENANT_PROFILE_LIMITS.city}
              autoComplete="address-level2"
              {...register("city")}
            />
          </FormField>
          <FormField id="phone" label="Teléfono de contacto" error={errors.phone?.message}>
            <Input
              {...fieldA11y("phone", errors.phone?.message)}
              type="tel"
              autoComplete="tel"
              {...register("phone")}
            />
          </FormField>
          <FormField id="contactEmail" label="Correo de contacto" error={errors.contactEmail?.message}>
            <Input
              {...fieldA11y("contactEmail", errors.contactEmail?.message)}
              type="email"
              autoComplete="email"
              {...register("contactEmail")}
            />
          </FormField>
        </div>
      </FormSection>

      <div className="flex justify-end">
        <Button type="submit" disabled={update.isPending || !isDirty}>
          {update.isPending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

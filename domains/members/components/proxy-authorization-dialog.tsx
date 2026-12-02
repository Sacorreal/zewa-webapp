"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileSignature } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { DocumentFileField } from "@/components/shared/document-file-field";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PersonProfileFields } from "@/domains/census/components/person-profile-fields";
import { PropertyUnitSelect } from "@/domains/property-structure/components/property-unit-select";
import type { UnitSelection } from "@/domains/property-structure/types/structure.types";
import { todayInColombia } from "@/lib/format";
import { PDF_ACCEPT_ATTRIBUTE, PDF_FORMATS_LABEL } from "@/lib/validation/pdf";
import { cn } from "@/lib/utils";
import { PROXY_SCOPE_LABELS } from "../content/members-labels";
import { useCreateProxyAuthorization } from "../hooks/use-members.hooks";
import { PROXY_SCOPES } from "../types/members.types";
import {
  MEMBERS_LIMITS,
  type ProxyAuthorizationFormValues,
  type ProxyAuthorizationInput,
  proxyAuthorizationSchema,
} from "../validations/members.schema";
import { AttorneyMemberField } from "./attorney-member-field";
import { EMPTY_PERSON } from "./member-form-defaults";
import { PropertyOwnerField } from "./property-owner-field";

const FORM_ID = "proxy-authorization";
const SCOPE_ITEMS = PROXY_SCOPES.map((value) => ({ value, label: PROXY_SCOPE_LABELS[value] }));
const ATTORNEY_MODES = [
  { value: "existing", label: "Persona ya vinculada" },
  { value: "new", label: "Persona nueva" },
] as const;

const defaults = (): ProxyAuthorizationFormValues =>
  ({
    ...EMPTY_PERSON,
    ownerOccupantId: "",
    attorneyMode: "existing",
    attorneyMembershipId: "",
    scope: undefined,
    scopeDetails: "",
    validFrom: todayInColombia(),
    validUntil: "",
    file: undefined,
  }) as unknown as ProxyAuthorizationFormValues;

/**
 * Registra el poder que un propietario otorga a otra persona. La persona
 * apoderada recibe el rol APODERADO mientras tenga poderes vigentes.
 */
export function ProxyAuthorizationDialog() {
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState<UnitSelection | null>(null);
  const create = useCreateProxyAuthorization();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProxyAuthorizationFormValues, unknown, ProxyAuthorizationInput>({
    resolver: zodResolver(proxyAuthorizationSchema),
    defaultValues: defaults(),
  });
  const mode = useWatch({ control, name: "attorneyMode" });
  const pending = create.isPending;

  function close() {
    setOpen(false);
    setUnit(null);
    reset(defaults());
    create.reset();
  }

  function changeOpen(next: boolean) {
    if (pending) return;
    if (next) setOpen(true);
    else close();
  }

  const dateField = (name: "validFrom" | "validUntil", label: string) => (
    <FormField id={`${FORM_ID}-${name}`} label={label} error={errors[name]?.message}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Input {...fieldA11y(`${FORM_ID}-${name}`, errors[name]?.message)} type="date" disabled={pending} {...field} />
        )}
      />
    </FormField>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <FileSignature data-icon="inline-start" aria-hidden="true" />
        Registrar poder
      </Button>
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!pending} className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Registrar poder</DialogTitle>
            <DialogDescription>
              El poder solo autoriza actuar por el inmueble y con el alcance indicados, mientras esté vigente.
            </DialogDescription>
          </DialogHeader>
          <form
            id={FORM_ID}
            noValidate
            className="flex flex-col gap-5"
            onSubmit={handleSubmit((values) => create.mutate(values, { onSuccess: close }))}
          >
            <FormAlert message={create.error?.message} />
            <PropertyUnitSelect
              idPrefix={`${FORM_ID}-unit`}
              value={unit}
              onChange={(next) => {
                setUnit(next);
                setValue("ownerOccupantId", "");
              }}
              disabled={pending}
            />
            {unit?.propertyId && (
              <Controller
                control={control}
                name="ownerOccupantId"
                render={({ field }) => (
                  <PropertyOwnerField
                    propertyId={unit.propertyId}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={pending}
                    error={errors.ownerOccupantId?.message}
                  />
                )}
              />
            )}
            {!unit?.propertyId && errors.ownerOccupantId && (
              <p role="alert" className="text-xs text-destructive">
                {errors.ownerOccupantId.message}
              </p>
            )}

            <fieldset className="flex flex-col gap-3">
              <legend className="mb-1 text-sm font-medium text-navy">Persona apoderada</legend>
              <Controller
                control={control}
                name="attorneyMode"
                render={({ field }) => (
                  <div className="flex gap-2" role="radiogroup" aria-label="Tipo de persona apoderada">
                    {ATTORNEY_MODES.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={field.value === option.value}
                        onClick={() => field.onChange(option.value)}
                        disabled={pending}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium",
                          field.value === option.value
                            ? "border-petrol bg-sage text-petrol"
                            : "border-line text-ink-soft",
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              />
              {mode === "existing" ? (
                <Controller
                  control={control}
                  name="attorneyMembershipId"
                  render={({ field }) => (
                    <AttorneyMemberField
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                      error={errors.attorneyMembershipId?.message}
                    />
                  )}
                />
              ) : (
                <PersonProfileFields control={control} errors={errors} idPrefix={`${FORM_ID}-attorney`} />
              )}
            </fieldset>

            <FormField id={`${FORM_ID}-scope`} label="Alcance" error={errors.scope?.message}>
              <Controller
                control={control}
                name="scope"
                render={({ field }) => (
                  <Select
                    items={SCOPE_ITEMS}
                    value={field.value ?? null}
                    onValueChange={(value) => field.onChange(value)}
                    disabled={pending}
                  >
                    <SelectTrigger {...fieldA11y(`${FORM_ID}-scope`, errors.scope?.message)} className="w-full">
                      <SelectValue placeholder="Elegir alcance" />
                    </SelectTrigger>
                    <SelectContent>
                      {SCOPE_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <FormField id={`${FORM_ID}-scopeDetails`} label="Detalle del alcance (opcional)" error={errors.scopeDetails?.message}>
              <Controller
                control={control}
                name="scopeDetails"
                render={({ field }) => (
                  <Textarea
                    {...fieldA11y(`${FORM_ID}-scopeDetails`, errors.scopeDetails?.message)}
                    rows={2}
                    maxLength={MEMBERS_LIMITS.scopeDetails}
                    disabled={pending}
                    {...field}
                  />
                )}
              />
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              {dateField("validFrom", "Vigente desde")}
              {dateField("validUntil", "Vigente hasta")}
            </div>
            <Controller
              control={control}
              name="file"
              render={({ field, fieldState }) => (
                <DocumentFileField
                  label="Documento del poder"
                  hint={`${PDF_FORMATS_LABEL}, hasta 20 MB.`}
                  placeholder="Elegir el PDF del poder firmado"
                  accept={PDF_ACCEPT_ATTRIBUTE}
                  file={field.value}
                  onFileChange={field.onChange}
                  error={fieldState.error?.message}
                  disabled={pending}
                />
              )}
            />
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={pending} />}>Cancelar</DialogClose>
            <Button type="submit" form={FORM_ID} disabled={pending}>
              {pending ? "Registrando…" : "Registrar poder"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

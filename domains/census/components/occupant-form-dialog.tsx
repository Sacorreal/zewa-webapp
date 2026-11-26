"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, UserPlus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
import {
  DOCUMENT_TYPE_LABELS,
  RELATION_LABELS,
} from "@/domains/properties/content/property-labels";
import {
  DOCUMENT_TYPES,
  type Occupant,
  type PropertyRelation,
} from "@/domains/properties/types/property.types";
import { useRegisterOccupant, useUpdateOccupant } from "../hooks/use-occupant-mutations.hooks";
import {
  MEMBER_PROFILE_LIMITS,
  type RegisterOccupantFormValues,
  type RegisterOccupantInput,
  registerOccupantSchema,
} from "../validations/occupant.schema";

const NO_DOCUMENT = "NONE";
const DOCUMENT_ITEMS = [
  { value: NO_DOCUMENT, label: "Sin documento" },
  ...DOCUMENT_TYPES.map((type) => ({ value: type, label: `${type} · ${DOCUMENT_TYPE_LABELS[type]}` })),
];

type OccupantFormDialogProps =
  | { mode: "create"; propertyId: string; relation: PropertyRelation }
  | { mode: "edit"; occupant: Occupant };

function initialValues(props: OccupantFormDialogProps): RegisterOccupantFormValues {
  if (props.mode === "create") {
    return {
      firstName: "",
      lastName: "",
      documentType: "",
      documentNumber: "",
      phone: "",
      email: "",
      relation: props.relation,
    };
  }
  const { occupant } = props;
  return {
    firstName: occupant.firstName ?? "",
    lastName: occupant.lastName ?? "",
    documentType: occupant.documentType ?? "",
    documentNumber: occupant.documentNumber ?? "",
    phone: occupant.phone ?? "",
    email: occupant.email,
    relation: occupant.relation,
  };
}

/** Alta de un propietario o arrendatario en un inmueble, o edición de sus datos. */
export function OccupantFormDialog(props: OccupantFormDialogProps) {
  const editing = props.mode === "edit";
  const relation = editing ? props.occupant.relation : props.relation;
  const formId = editing ? `occupant-${props.occupant.id}` : `occupant-new-${relation}`;
  const [open, setOpen] = useState(false);
  const register = useRegisterOccupant(editing ? "" : props.propertyId);
  const update = useUpdateOccupant(editing ? props.occupant.id : "");
  const mutation = editing ? update : register;
  const {
    register: field,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<RegisterOccupantFormValues, unknown, RegisterOccupantInput>({
    resolver: zodResolver(registerOccupantSchema),
    defaultValues: initialValues(props),
  });

  function changeOpen(next: boolean) {
    if (mutation.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      mutation.reset();
    }
  }

  function close() {
    setOpen(false);
    mutation.reset();
  }

  function submit(values: RegisterOccupantInput) {
    if (editing) {
      update.mutate(values, {
        onSuccess: (saved) => {
          close();
          reset(initialValues({ mode: "edit", occupant: saved }));
        },
      });
      return;
    }
    register.mutate(values, {
      onSuccess: () => {
        close();
        reset();
      },
    });
  }

  const label = RELATION_LABELS[relation].singular.toLowerCase();

  return (
    <>
      {editing ? (
        <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label={`Editar ${label}`}>
          <Pencil aria-hidden="true" />
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <UserPlus data-icon="inline-start" aria-hidden="true" />
          Agregar {label}
        </Button>
      )}
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={!mutation.isPending} className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? `Editar ${label}` : `Agregar ${label}`}</DialogTitle>
            <DialogDescription>
              {editing
                ? "El correo identifica a la persona y no se edita aquí."
                : "Quedará pendiente hasta que confirme sus datos; no recibe acceso a ZEWA por ahora."}
            </DialogDescription>
          </DialogHeader>
          <form id={formId} noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
            <FormAlert message={mutation.error?.message} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id={`${formId}-firstName`} label="Nombres" error={errors.firstName?.message}>
                <Input
                  {...fieldA11y(`${formId}-firstName`, errors.firstName?.message)}
                  maxLength={MEMBER_PROFILE_LIMITS.firstName}
                  autoComplete="off"
                  {...field("firstName")}
                />
              </FormField>
              <FormField id={`${formId}-lastName`} label="Apellidos" error={errors.lastName?.message}>
                <Input
                  {...fieldA11y(`${formId}-lastName`, errors.lastName?.message)}
                  maxLength={MEMBER_PROFILE_LIMITS.lastName}
                  autoComplete="off"
                  {...field("lastName")}
                />
              </FormField>
              <FormField
                id={`${formId}-documentType`}
                label="Tipo de documento"
                error={errors.documentType?.message}
              >
                <Controller
                  control={control}
                  name="documentType"
                  render={({ field: select }) => (
                    <Select
                      items={DOCUMENT_ITEMS}
                      value={select.value || NO_DOCUMENT}
                      onValueChange={(value) =>
                        select.onChange(value === NO_DOCUMENT ? "" : String(value))
                      }
                    >
                      <SelectTrigger
                        {...fieldA11y(`${formId}-documentType`, errors.documentType?.message)}
                        className="w-full"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DOCUMENT_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField
                id={`${formId}-documentNumber`}
                label="Número de documento"
                error={errors.documentNumber?.message}
              >
                <Input
                  {...fieldA11y(`${formId}-documentNumber`, errors.documentNumber?.message)}
                  maxLength={MEMBER_PROFILE_LIMITS.documentNumber}
                  autoComplete="off"
                  {...field("documentNumber")}
                />
              </FormField>
              <FormField id={`${formId}-email`} label="Correo electrónico" error={errors.email?.message}>
                <Input
                  {...fieldA11y(`${formId}-email`, errors.email?.message)}
                  type="email"
                  autoComplete="off"
                  readOnly={editing}
                  className={editing ? "bg-subtle text-ink-soft" : undefined}
                  {...field("email")}
                />
              </FormField>
              <FormField id={`${formId}-phone`} label="Teléfono" error={errors.phone?.message}>
                <Input
                  {...fieldA11y(`${formId}-phone`, errors.phone?.message)}
                  type="tel"
                  autoComplete="off"
                  {...field("phone")}
                />
              </FormField>
            </div>
          </form>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={mutation.isPending} />}>
              Cancelar
            </DialogClose>
            <Button type="submit" form={formId} disabled={mutation.isPending || !isDirty}>
              {mutation.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

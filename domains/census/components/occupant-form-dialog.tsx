"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, UserPlus } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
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
import { RELATION_LABELS } from "@/domains/properties/content/property-labels";
import {
  type Occupant,
  PROPERTY_RELATIONS,
  type PropertyRelation,
} from "@/domains/properties/types/property.types";
import {
  isCompleteSelection,
  PropertyUnitSelect,
} from "@/domains/property-structure/components/property-unit-select";
import type { UnitSelection } from "@/domains/property-structure/types/structure.types";
import { CensusPersonFields } from "./census-person-fields";
import { PersonProfileFields } from "./person-profile-fields";
import {
  useRegisterOccupant,
  useUpdateOccupant,
} from "../hooks/use-occupant-mutations.hooks";
import {
  type OccupantFormInput,
  type OccupantFormValues,
  occupantFormSchema,
} from "../validations/occupant.schema";

/**
 * `create` desde la ficha del inmueble (unidad y relación fijas), `census`
 * desde el censo (se eligen la unidad y la relación) o `edit`.
 */
type OccupantFormDialogProps =
  | { mode: "create"; propertyId: string; relation: PropertyRelation }
  | { mode: "census" }
  | { mode: "edit"; occupant: Occupant };

const RELATION_CHOICES = PROPERTY_RELATIONS.map((value) => ({
  value,
  label: RELATION_LABELS[value].singular,
}));

const UNIT_REQUIRED = "Elige la unidad.";

function initialValues(props: OccupantFormDialogProps): OccupantFormValues {
  if (props.mode !== "edit") {
    return {
      firstName: "",
      lastName: "",
      documentType: "",
      documentNumber: "",
      phone: "",
      landlinePhone: "",
      alternatePhone: "",
      birthDate: "",
      arrivalOn: "",
      kinship: "",
      email: "",
      relation: props.mode === "create" ? props.relation : "OWNER",
    };
  }
  const { occupant } = props;
  return {
    firstName: occupant.firstName ?? "",
    lastName: occupant.lastName ?? "",
    documentType: occupant.documentType ?? "",
    documentNumber: occupant.documentNumber ?? "",
    phone: occupant.phone ?? "",
    landlinePhone: occupant.landlinePhone ?? "",
    alternatePhone: occupant.alternatePhone ?? "",
    birthDate: occupant.birthDate ?? "",
    arrivalOn: occupant.arrivalOn ?? "",
    kinship: occupant.kinship ?? "",
    email: occupant.email,
    relation: occupant.relation,
  };
}

/** Alta de un propietario, arrendatario o residente en un inmueble, o edición de sus datos. */
export function OccupantFormDialog(props: OccupantFormDialogProps) {
  const editing = props.mode === "edit";
  const choosingUnit = props.mode === "census";
  const formId = editing
    ? `occupant-${props.occupant.id}`
    : choosingUnit
      ? "occupant-census-new"
      : `occupant-new-${props.relation}`;
  const [open, setOpen] = useState(false);
  const [unit, setUnit] = useState<UnitSelection | null>(null);
  const [unitError, setUnitError] = useState<string>();
  const register = useRegisterOccupant();
  const update = useUpdateOccupant(editing ? props.occupant.id : "");
  const mutation = editing ? update : register;
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<OccupantFormValues, unknown, OccupantFormInput>({
    resolver: zodResolver(occupantFormSchema),
    defaultValues: initialValues(props),
  });
  const relation = useWatch({ control, name: "relation" });

  function resetUnit() {
    setUnit(null);
    setUnitError(undefined);
  }

  function chooseUnit(next: UnitSelection | null) {
    setUnit(next);
    if (isCompleteSelection(next)) setUnitError(undefined);
  }

  function changeOpen(next: boolean) {
    if (mutation.isPending) return;
    setOpen(next);
    if (!next) {
      reset();
      resetUnit();
      mutation.reset();
    }
  }

  function targetPropertyId(): string | null {
    if (props.mode === "create") return props.propertyId;
    return isCompleteSelection(unit) ? unit.propertyId : null;
  }

  function validateUnit() {
    if (choosingUnit && !isCompleteSelection(unit)) setUnitError(UNIT_REQUIRED);
  }

  function close() {
    setOpen(false);
    mutation.reset();
  }

  function submit(values: OccupantFormInput) {
    if (editing) {
      update.mutate(values, {
        onSuccess: (saved) => {
          close();
          reset(initialValues({ mode: "edit", occupant: saved }));
        },
      });
      return;
    }
    const propertyId = targetPropertyId();
    if (!propertyId) {
      setUnitError(UNIT_REQUIRED);
      return;
    }
    register.mutate(
      { propertyId, input: values },
      {
        onSuccess: () => {
          close();
          reset();
          resetUnit();
        },
      },
    );
  }

  const label = choosingUnit
    ? "persona"
    : RELATION_LABELS[relation].singular.toLowerCase();

  return (
    <>
      {editing ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setOpen(true)}
          aria-label={`Editar ${label}`}
        >
          <Pencil aria-hidden="true" />
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          <UserPlus data-icon="inline-start" aria-hidden="true" />
          Agregar {label}
        </Button>
      )}
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogContent
          showCloseButton={!mutation.isPending}
          className="max-h-[90vh] overflow-y-auto sm:max-w-xl"
        >
          <DialogHeader>
            <DialogTitle>
              {editing ? `Editar ${label}` : `Agregar ${label}`}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "El correo identifica a la persona y no se edita aquí."
                : "Quedará pendiente hasta que confirme sus datos; no recibe acceso a ZEWA por ahora."}
              {choosingUnit &&
                " Los arrendatarios solo se registran en unidades arrendadas y los residentes, en unidades ocupadas."}
            </DialogDescription>
          </DialogHeader>
          <form
            id={formId}
            noValidate
            onSubmit={(event) => {
              validateUnit();
              return handleSubmit(submit)(event);
            }}
            className="flex flex-col gap-4"
          >
            <FormAlert message={mutation.error?.message} />
            {choosingUnit && (
              <>
                <PropertyUnitSelect
                  idPrefix={`${formId}-unit`}
                  value={unit}
                  onChange={chooseUnit}
                  disabled={mutation.isPending}
                  error={unitError}
                />
                <FormField
                  id={`${formId}-relation`}
                  label="Relación con la unidad"
                  error={errors.relation?.message}
                >
                  <Controller
                    control={control}
                    name="relation"
                    render={({ field }) => (
                      <ChoiceSelect<PropertyRelation>
                        id={`${formId}-relation`}
                        choices={RELATION_CHOICES}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Elegir relación"
                        error={errors.relation?.message}
                        disabled={mutation.isPending}
                      />
                    )}
                  />
                </FormField>
              </>
            )}
            <PersonProfileFields
              control={control}
              errors={errors}
              idPrefix={formId}
              emailReadOnly={editing}
              phoneLabel="Celular"
            />
            <CensusPersonFields
              control={control}
              errors={errors}
              idPrefix={formId}
              relation={relation}
            />
          </form>
          <DialogFooter>
            <DialogClose
              render={
                <Button variant="outline" disabled={mutation.isPending} />
              }
            >
              Cancelar
            </DialogClose>
            <Button
              type="submit"
              form={formId}
              disabled={mutation.isPending || (!isDirty && !choosingUnit)}
            >
              {mutation.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

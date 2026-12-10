"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Paperclip, Pencil, ShieldAlert, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ChoiceSelect } from "@/components/shared/choice-select";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatFileSize } from "@/lib/format";
import { useDirectUpload } from "@/lib/uploads/use-direct-upload.hooks";
import { PSC_EVIDENCE_KIND_LABELS } from "../content/psc-labels";
import { pscEvidenceSteps, useRemovePscEvidence, useUpdatePscEvidence } from "../hooks/use-psc-cases.hooks";
import { type PscEvidence, PSC_EVIDENCE_KINDS, type PscEvidenceTarget } from "../types/psc-case.types";
import {
  PSC_EVIDENCE_ACCEPT,
  PSC_EVIDENCE_FORMATS_LABEL,
  type PscEvidenceDetailsInput,
  pscEvidenceDetailsSchema,
  pscEvidenceError,
} from "../validations/psc-case.schema";

const KIND_CHOICES = PSC_EVIDENCE_KINDS.map((value) => ({ value, label: PSC_EVIDENCE_KIND_LABELS[value] }));

/** Pruebas del hecho: tipo y descripción, luego el archivo. Se editan y quitan solo en REGISTRO. */
export function PscEvidencePanel({
  processId,
  evidence,
  editable,
}: {
  processId: string;
  evidence: PscEvidence[];
  editable: boolean;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="font-heading text-lg font-semibold text-navy">Pruebas del hecho</h2>
        <p className="text-sm text-ink-soft">
          {PSC_EVIDENCE_FORMATS_LABEL} de hasta 20 MB. Quedan en el expediente y las verá el Consejo.
        </p>
      </header>
      {editable && <EvidenceWarnings empty={evidence.length === 0} />}
      {evidence.length === 0 ? (
        <p className="text-sm text-ink-soft">Aún no hay pruebas cargadas.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {evidence.map((item) => (
            <EvidenceRow key={item.id} processId={processId} item={item} editable={editable} />
          ))}
        </ul>
      )}
      {editable && <EvidenceUploadForm processId={processId} />}
    </section>
  );
}

function EvidenceWarnings({ empty }: { empty: boolean }) {
  return (
    <div className="flex flex-col gap-2 rounded-card border border-warning-soft bg-warning-soft px-4 py-3 text-sm text-warning-ink">
      <p className="flex items-start gap-2">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>
          <span className="font-medium">No existe falta sin prueba.</span>{" "}
          {empty
            ? "Carga al menos una prueba que soporte el hecho antes de continuar con el proceso."
            : "Verifica que las pruebas soporten cada elemento del hecho descrito."}
        </span>
      </p>
      <p>
        Las pruebas serán visibles para el Consejo y para los responsables del proceso. Evita cargar datos personales de
        terceros que no sean necesarios (Ley 1581 de 2012).
      </p>
    </div>
  );
}

function EvidenceRow({ processId, item, editable }: { processId: string; item: PscEvidence; editable: boolean }) {
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const remove = useRemovePscEvidence(processId);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line px-3 py-2 text-sm">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium text-navy">
          {PSC_EVIDENCE_KIND_LABELS[item.kind]} · {item.description}
        </span>
        <a href={item.url} target="_blank" rel="noreferrer" className="truncate text-xs text-petrol hover:underline">
          <Paperclip className="mr-1 inline size-3" aria-hidden="true" />
          {item.fileName} ({formatFileSize(item.sizeBytes)})
        </a>
      </div>
      {editable && (
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)} aria-label={`Editar ${item.fileName}`}>
            <Pencil aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setRemoving(true)} aria-label={`Quitar ${item.fileName}`}>
            <Trash2 aria-hidden="true" />
          </Button>
          <EvidenceDetailsDialog processId={processId} item={item} open={editing} onOpenChange={setEditing} />
          <ConfirmationDialog
            open={removing}
            onOpenChange={setRemoving}
            title="Quitar la prueba"
            description={`Se eliminará «${item.fileName}» del expediente. Queda registrado en la auditoría.`}
            confirmLabel="Quitar prueba"
            tone="destructive"
            pending={remove.isPending}
            onConfirm={() => remove.mutate(item.id, { onSuccess: () => setRemoving(false) })}
          />
        </div>
      )}
    </li>
  );
}

function EvidenceDetailsDialog({
  processId,
  item,
  open,
  onOpenChange,
}: {
  processId: string;
  item: PscEvidence;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const update = useUpdatePscEvidence(processId);
  const form = useForm<PscEvidenceDetailsInput>({
    resolver: zodResolver(pscEvidenceDetailsSchema),
    values: { kind: item.kind, description: item.description },
  });
  return (
    <Dialog open={open} onOpenChange={(next) => !update.isPending && onOpenChange(next)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar la prueba</DialogTitle>
        </DialogHeader>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit((details) =>
            update.mutate({ id: item.id, details }, { onSuccess: () => onOpenChange(false) }),
          )}
        >
          <EvidenceDetailsFields form={form} idPrefix={`psc-evidence-${item.id}`} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" disabled={update.isPending} />}>Cancelar</DialogClose>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? "Guardando…" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EvidenceDetailsFields({
  form,
  idPrefix,
}: {
  form: ReturnType<typeof useForm<PscEvidenceDetailsInput>>;
  idPrefix: string;
}) {
  const { errors } = form.formState;
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_1fr]">
      <FormField id={`${idPrefix}-kind`} label="Tipo de prueba" error={errors.kind?.message}>
        <Controller
          control={form.control}
          name="kind"
          render={({ field }) => (
            <ChoiceSelect
              id={`${idPrefix}-kind`}
              choices={KIND_CHOICES}
              value={field.value ?? null}
              onChange={field.onChange}
              placeholder="Elegir el tipo"
              error={errors.kind?.message}
            />
          )}
        />
      </FormField>
      <FormField
        id={`${idPrefix}-description`}
        label="Descripción"
        hint="Qué muestra la prueba: fecha, folio, lugar…"
        error={errors.description?.message}
      >
        <Input
          {...fieldA11y(`${idPrefix}-description`, errors.description?.message)}
          {...form.register("description")}
        />
      </FormField>
    </div>
  );
}

/** Primero el tipo y la descripción; después se elige el archivo y sube directo al storage. */
function EvidenceUploadForm({ processId }: { processId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useDirectUpload<PscEvidenceTarget>();
  const form = useForm<PscEvidenceDetailsInput>({
    resolver: zodResolver(pscEvidenceDetailsSchema),
    defaultValues: { description: "" },
  });

  function pick(file: File | undefined, details: PscEvidenceDetailsInput) {
    if (input.current) input.current.value = "";
    if (!file) return;
    const error = pscEvidenceError(file);
    if (error) {
      toast.error(error);
      return;
    }
    upload.mutate(
      { file, steps: pscEvidenceSteps(processId, details, file) },
      {
        onSuccess: () => {
          toast.success("Prueba cargada.");
          form.reset({ kind: undefined, description: "" });
        },
      },
    );
  }

  function chooseFile() {
    input.current?.click();
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-4 border-t border-line pt-4"
      onSubmit={(event) => void form.handleSubmit(chooseFile)(event)}
    >
      <p className="text-sm font-medium text-navy">Agregar una prueba</p>
      <EvidenceDetailsFields form={form} idPrefix="psc-evidence-new" />
      <input
        ref={input}
        type="file"
        accept={PSC_EVIDENCE_ACCEPT}
        className="hidden"
        onChange={(event) => pick(event.target.files?.[0], form.getValues())}
      />
      <Button type="submit" variant="outline" className="w-fit" disabled={upload.isPending}>
        <Paperclip aria-hidden="true" />
        {upload.isPending ? `Subiendo… ${upload.progress} %` : "Elegir archivo y subir"}
      </Button>
    </form>
  );
}

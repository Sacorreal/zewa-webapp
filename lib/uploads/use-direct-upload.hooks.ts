"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { ActionResult } from "@/lib/actions/action-result";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { type DirectUploadTarget, putFileToStorage } from "./direct-upload.client";

/** Reserva con id: la mayoría de las subidas se confirman o cancelan por su id. */
export type ReservedUpload = DirectUploadTarget & { id?: string };

/** Pasos del puente BFF de una subida directa: reservar, confirmar y liberar. */
export interface DirectUploadSteps<Target extends ReservedUpload> {
  request: () => Promise<ActionResult<Target>>;
  confirm: (target: Target) => Promise<ActionResult<unknown>>;
  cancel: (target: Target) => Promise<unknown>;
}

/**
 * Pide la URL de subida, envía el archivo al storage con progreso y confirma.
 * Si el envío falla, libera la reserva para que se pueda volver a intentar.
 * Devuelve la reserva (su `id` identifica el archivo en zewa-api).
 */
export function useDirectUpload<Target extends ReservedUpload = ReservedUpload>() {
  const [progress, setProgress] = useState(0);
  const mutation = useMutation({
    mutationFn: async ({
      file,
      steps,
    }: {
      file: File;
      steps: DirectUploadSteps<Target>;
    }): Promise<Target> => {
      setProgress(0);
      const target = await unwrapAction(steps.request());
      try {
        await putFileToStorage(target, file, setProgress);
      } catch (error) {
        await steps.cancel(target);
        throw error;
      }
      await unwrapAction(steps.confirm(target));
      return target;
    },
    onError: notifyError,
  });
  return { ...mutation, progress };
}

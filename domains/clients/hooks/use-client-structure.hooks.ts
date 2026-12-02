"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { removeClientStructureUnit } from "../services/clients.actions";
import { formatUnitLocation } from "@/domains/property-structure/content/unit-location";
import type { UnitLocationScheme, UnitSelection } from "@/domains/property-structure/types/structure.types";

export function useRemoveStructureUnit(clientId: string, scheme: UnitLocationScheme) {
  return useMutation({
    mutationFn: ({ propertyId }: UnitSelection) => unwrapAction(removeClientStructureUnit(clientId, propertyId)),
    onSuccess: (_, unit) => toast.success(`Se retiró ${formatUnitLocation(scheme, unit)} de la estructura.`),
    onError: notifyError,
  });
}

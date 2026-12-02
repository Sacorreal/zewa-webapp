"use client";

import { useQuery } from "@tanstack/react-query";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { getTenantStructure } from "../services/structure.actions";

/** La estructura cambia muy poco (solo la edita el SUPERADMIN). */
const STRUCTURE_STALE_TIME_MS = 5 * 60 * 1000;

export function useTenantStructure() {
  return useQuery({
    queryKey: ["tenant-structure"],
    queryFn: () => unwrapAction(getTenantStructure()),
    staleTime: STRUCTURE_STALE_TIME_MS,
  });
}

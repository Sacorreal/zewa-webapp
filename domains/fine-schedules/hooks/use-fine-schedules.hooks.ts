"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { notifyError } from "@/lib/actions/notify";
import { unwrapAction } from "@/lib/actions/unwrap-action";
import { fineProposalRoute, fineScheduleRoute } from "@/domains/tenant-dashboard/content/tenant-routes";
import { confirmFineSchedule, pollFineProposal, requestFineProposal } from "../services/fine-schedules.actions";
import type { FineProposal } from "../types/fine-schedule.types";
import type { ConfirmFineScheduleInput } from "../validations/fine-schedule.schema";

const PROPOSAL_POLL_MS = 3_000;

/** Propuesta del agente; se consulta cada 3 s mientras está en curso. */
export function useFineProposal(initial: FineProposal) {
  const query = useQuery({
    queryKey: ["fine-proposal", initial.id],
    queryFn: () => unwrapAction(pollFineProposal(initial.id)),
    initialData: initial,
    refetchInterval: (current) => (current.state.data?.status === "RUNNING" ? PROPOSAL_POLL_MS : false),
  });
  return query.data ?? initial;
}

export function useRequestFineProposal() {
  const router = useRouter();
  return useMutation({
    mutationFn: (assemblyId: string | null) => unwrapAction(requestFineProposal(assemblyId)),
    onSuccess: (proposal) => {
      toast.success("El agente está leyendo los documentos para proponer la tabla.");
      router.push(fineProposalRoute(proposal.id));
    },
    onError: notifyError,
  });
}

/** Los errores del API (lista de problemas de la tabla) los muestra el editor. */
export function useConfirmFineSchedule() {
  const router = useRouter();
  return useMutation({
    mutationFn: (input: ConfirmFineScheduleInput) => unwrapAction(confirmFineSchedule(input)),
    onSuccess: (schedule) => {
      toast.success(`Versión ${schedule.version} confirmada. Los procesos ya tasados conservan su valor.`);
      for (const warning of schedule.warnings) toast.warning(warning);
      router.push(fineScheduleRoute(schedule.assemblyId));
    },
  });
}

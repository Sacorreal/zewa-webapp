"use client";

import { useState } from "react";
import { ConfirmationDialog } from "@/components/shared/confirmation-dialog";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SanctionProcessStatus } from "@/domains/sanction-processes/types/sanction-process.types";
import { formatCalendarDate } from "@/lib/format";
import { useCaseAction, useSimpleCaseAction } from "../hooks/use-sanction-case.hooks";
import { markPaidSchema } from "../validations/sanction-case.schema";

interface AccountingPanelProps {
  processId: string;
  status: SanctionProcessStatus;
  chargeOn: string | null;
  canCharge: boolean;
  canManagePayments: boolean;
}

/** Cargue contable (administración) y pago (contador). */
export function AccountingPanel({ processId, status, chargeOn, canCharge, canManagePayments }: AccountingPanelProps) {
  const simple = useSimpleCaseAction(processId);
  const paid = useCaseAction(processId, "Pago registrado. Se expidió el auto de cierre.");
  const [voucher, setVoucher] = useState("");
  const [error, setError] = useState<string>();
  const [confirmingPaid, setConfirmingPaid] = useState<string | null>(null);

  const showCharge = canCharge && status === "CHARGE_ORDERED";
  const showPayments = canManagePayments && (status === "CHARGED" || status === "PENDING_PAYMENT");
  if (!showCharge && !showPayments) return null;

  function reviewPaid() {
    const parsed = markPaidSchema.safeParse({ accountingVoucher: voucher });
    if (!parsed.success) {
      setError(parsed.error.flatten().fieldErrors.accountingVoucher?.[0]);
      return;
    }
    setError(undefined);
    setConfirmingPaid(parsed.data.accountingVoucher);
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-petrol/30 bg-white p-5 shadow-card sm:p-6">
      <header>
        <h2 className="font-heading text-lg font-semibold text-navy">Contabilidad</h2>
        {chargeOn && <p className="text-sm text-ink-soft">Fecha de cargue: {formatCalendarDate(chargeOn)}.</p>}
      </header>
      <FormAlert message={simple.error?.message ?? paid.error?.message} />
      {showCharge && (
        <Button
          className="w-fit"
          disabled={simple.isPending}
          onClick={() =>
            simple.mutate({ action: "accounting/charge", successMessage: "Sanción cargada en contabilidad." })
          }
        >
          Marcar como cargada en contabilidad
        </Button>
      )}
      {showPayments && (
        <div className="flex flex-col gap-3">
          {status === "CHARGED" && (
            <Button
              variant="outline"
              className="w-fit"
              disabled={simple.isPending}
              onClick={() =>
                simple.mutate({ action: "accounting/pending-payment", successMessage: "Marcada como pendiente de pago." })
              }
            >
              Marcar como pendiente de pago
            </Button>
          )}
          <FormField id="accounting-voucher" label="Número del soporte contable del pago" error={error}>
            <Input
              {...fieldA11y("accounting-voucher", error)}
              value={voucher}
              onChange={(event) => setVoucher(event.target.value)}
            />
          </FormField>
          <Button className="w-fit" onClick={reviewPaid} disabled={paid.isPending}>
            Registrar pago
          </Button>
        </div>
      )}
      <ConfirmationDialog
        open={confirmingPaid !== null}
        onOpenChange={(open) => !open && setConfirmingPaid(null)}
        title="¿Registrar el pago?"
        description="Se expedirá el auto de cierre por pago y se notificará a los responsables."
        confirmLabel="Registrar pago"
        pending={paid.isPending}
        onConfirm={() =>
          paid.mutate(
            { action: "accounting/paid", input: { accountingVoucher: confirmingPaid } },
            { onSuccess: () => setConfirmingPaid(null) },
          )
        }
      />
    </section>
  );
}

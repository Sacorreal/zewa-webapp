import { Mail } from "lucide-react";
import type { CouncilSettings } from "../types/council.types";
import { CouncilNotificationEmailDialog } from "./council-notification-email-dialog";

interface CouncilNotificationEmailCardProps {
  settings: CouncilSettings;
  canManage: boolean;
}

/** Correo colectivo del consejo: lo dirigido al consejo como órgano llega ahí, no a cada miembro. */
export function CouncilNotificationEmailCard({ settings, canManage }: CouncilNotificationEmailCardProps) {
  const { notificationEmail } = settings;
  return (
    <section
      aria-labelledby="council-notification-email-title"
      className="flex flex-col gap-3 rounded-card border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <Mail className="mt-0.5 size-5 shrink-0 text-petrol" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h2 id="council-notification-email-title" className="text-sm font-semibold text-navy">
            Correo de notificaciones del consejo
          </h2>
          {notificationEmail ? (
            <p className="font-medium break-all text-navy">{notificationEmail}</p>
          ) : (
            <p className="text-sm text-ink-soft">Sin registrar.</p>
          )}
          <p className="text-xs text-ink-soft">
            Las comunicaciones dirigidas al consejo llegan a este correo, no a cada miembro por separado.
          </p>
        </div>
      </div>
      {canManage && <CouncilNotificationEmailDialog key={notificationEmail} current={notificationEmail} />}
    </section>
  );
}

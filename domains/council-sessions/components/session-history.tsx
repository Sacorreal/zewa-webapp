import { formatDateTime } from "@/lib/format";
import { RESPONSE_LABELS, SESSION_HISTORY_LABELS } from "../content/council-session-labels";
import type { InvitationResponse, SessionHistoryEntry } from "../types/council-sessions.types";

/** Detalle legible de una entrada (quién respondió qué, a quién se reenvió, el motivo). */
function detailOf({ action, newValues }: SessionHistoryEntry): string | null {
  if (!newValues) return null;
  const value = (key: string) => (typeof newValues[key] === "string" ? (newValues[key] as string) : null);
  switch (action) {
    case "COUNCIL_SESSION_INVITATION_ANSWERED": {
      const response = value("response") as InvitationResponse | null;
      const label = response ? RESPONSE_LABELS[response].label.toLowerCase() : null;
      return [value("memberName"), label].filter(Boolean).join(": ");
    }
    case "COUNCIL_SESSION_INVITATION_RESENT":
      return value("memberName");
    case "COUNCIL_SESSION_CANCELLED":
      return value("reason");
    case "COUNCIL_SESSION_CLOSED":
      return typeof newValues.signed === "number" && typeof newValues.notSigned === "number"
        ? `${newValues.signed} firmaron y ${newValues.notSigned} no firmaron`
        : null;
    default:
      return null;
  }
}

export function SessionHistory({ entries }: { entries: SessionHistoryEntry[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <h3 className="type-h4 text-navy">Historial</h3>
      <ol className="flex flex-col gap-3 text-sm">
        {entries.map((entry) => {
          const detail = detailOf(entry);
          return (
            <li key={entry.id} className="flex flex-col border-l-2 border-line pl-3">
              <span className="font-medium text-navy">{SESSION_HISTORY_LABELS[entry.action] ?? entry.action}</span>
              {detail && <span className="text-ink">{detail}</span>}
              <span className="text-xs text-ink-soft">
                {formatDateTime(entry.createdAt)}
                {entry.actorName && ` · ${entry.actorName}`}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

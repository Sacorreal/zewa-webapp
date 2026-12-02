"use client";

import { useState } from "react";
import { ReasonDialog } from "@/components/shared/reason-dialog";
import { Button } from "@/components/ui/button";
import { memberName, MEMBERSHIP_TRANSITIONS, NEXT_MEMBERSHIP_STATUSES } from "../content/members-labels";
import { useChangeMembershipStatus } from "../hooks/use-members.hooks";
import type { MemberDetail } from "../types/members.types";

type Target = keyof typeof MEMBERSHIP_TRANSITIONS;

/** Suspender, reactivar o finalizar la vinculación, con confirmación y motivo. */
export function MembershipStatusActions({ member }: { member: MemberDetail }) {
  const [target, setTarget] = useState<Target | null>(null);
  const change = useChangeMembershipStatus(member);
  const targets = NEXT_MEMBERSHIP_STATUSES[member.status];
  if (targets.length === 0) return null;
  const transition = target ? MEMBERSHIP_TRANSITIONS[target] : null;

  return (
    <div className="flex flex-wrap gap-2">
      {targets.map((status) => (
        <Button
          key={status}
          size="sm"
          variant={MEMBERSHIP_TRANSITIONS[status].tone === "destructive" ? "outline" : "default"}
          onClick={() => setTarget(status)}
        >
          {MEMBERSHIP_TRANSITIONS[status].action}
        </Button>
      ))}
      <ReasonDialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTarget(null);
            change.reset();
          }
        }}
        title={transition ? `${transition.action}: ${memberName(member)}` : ""}
        description={transition?.description ?? ""}
        confirmLabel={transition?.action ?? ""}
        tone={transition?.tone}
        pending={change.isPending}
        error={change.error?.message}
        onConfirm={(reason) =>
          target && change.mutate({ status: target, reason }, { onSuccess: () => setTarget(null) })
        }
      />
    </div>
  );
}

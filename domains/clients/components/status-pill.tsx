import { StatusPill } from "@/components/shared/status-pill";
import {
  CLIENT_STATUS_LABELS,
  DELIVERY_STATUS_LABELS,
  INVITATION_STATE_LABELS,
  MEMBERSHIP_STATUS_LABELS,
} from "../content/client-labels";
import type {
  ClientMembership,
  ClientStatus,
  DeliveryStatus,
  InvitationState,
} from "../types/client.types";

export const ClientStatusBadge = ({ status }: { status: ClientStatus }) => (
  <StatusPill {...CLIENT_STATUS_LABELS[status]} />
);

export const InvitationStateBadge = ({ state }: { state: InvitationState }) => (
  <StatusPill {...INVITATION_STATE_LABELS[state]} />
);

export const DeliveryStatusBadge = ({ status }: { status: DeliveryStatus }) => (
  <StatusPill {...DELIVERY_STATUS_LABELS[status]} />
);

export const MembershipStatusBadge = ({ status }: { status: ClientMembership["status"] }) => (
  <StatusPill {...MEMBERSHIP_STATUS_LABELS[status]} />
);

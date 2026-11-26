import { Building2, CircleCheck, Hourglass, PauseCircle } from "lucide-react";
import { StatCards, StatCardsSkeleton } from "@/components/shared/stat-cards";
import { getClientStats } from "../services/clients.actions";

export async function AdminDashboardCards() {
  const stats = await getClientStats();

  return (
    <StatCards
      items={[
        {
          key: "total",
          label: "Clientes registrados",
          value: stats.total,
          icon: Building2,
          iconClass: "bg-navy text-white",
        },
        {
          key: "active",
          label: "Activos",
          value: stats.active,
          icon: CircleCheck,
          iconClass: "bg-sage text-petrol",
        },
        {
          key: "pendingActivation",
          label: "Pendientes de activación",
          value: stats.pendingActivation,
          icon: Hourglass,
          iconClass: "bg-warning-soft text-warning-ink",
        },
        {
          key: "suspended",
          label: "Suspendidos",
          value: stats.suspended,
          icon: PauseCircle,
          iconClass: "bg-destructive/10 text-destructive",
        },
      ]}
    />
  );
}

export const AdminDashboardCardsSkeleton = () => <StatCardsSkeleton />;

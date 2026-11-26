import type { ReactNode } from "react";
import { AppShell } from "../app-shell/app-shell";
import { AdminNavigation } from "./admin-navigation";

/** Marco del panel global (SUPERADMIN). */
export function AdminShell({ userMenu, children }: { userMenu: ReactNode; children: ReactNode }) {
  return (
    <AppShell
      navigation={<AdminNavigation />}
      footerLabel="Administración global"
      storageKey="zewa:admin-sidebar-collapsed"
      userMenu={userMenu}
    >
      {children}
    </AppShell>
  );
}

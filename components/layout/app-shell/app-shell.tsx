"use client";

import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { ZewaHomeLink } from "@/components/brand/zewa-home-link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HIDDEN_WHEN_COLLAPSED, ShellContext } from "./shell-context";
import { useSidebarCollapsed } from "./use-sidebar-collapsed";

interface AppShellProps {
  /** Navegación de la zona (normalmente un `SidebarNav`). */
  navigation: ReactNode;
  /** Bloque bajo la marca (p. ej. el conjunto activo); se oculta con la barra colapsada. */
  sidebarHeader?: ReactNode;
  /** Distintivo junto a la marca; se oculta con la barra colapsada. */
  brandBadge?: ReactNode;
  footerLabel: string;
  /** Clave de `localStorage` para recordar si la barra está colapsada. */
  storageKey: string;
  userMenu: ReactNode;
  children: ReactNode;
}

/**
 * Estructura de las zonas autenticadas: barra lateral (cajón en móvil,
 * colapsable a solo iconos en escritorio), encabezado y contenido.
 */
export function AppShell({
  navigation,
  sidebarHeader,
  brandBadge,
  footerLabel,
  storageKey,
  userMenu,
  children,
}: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { collapsed, toggle } = useSidebarCollapsed(storageKey);
  const shell = useMemo(() => ({ collapsed, closeMenu: () => setMenuOpen(false) }), [collapsed]);
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = collapsed ? "Expandir barra lateral" : "Colapsar barra lateral";

  return (
    <ShellContext value={shell}>
      <div className="flex min-h-svh flex-1 bg-subtle">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-40 flex w-64 flex-col gap-6 bg-sidebar px-4 py-6 text-sidebar-foreground transition-[translate,width] lg:sticky lg:top-0 lg:h-svh lg:translate-x-0",
            menuOpen ? "translate-x-0" : "-translate-x-full",
            collapsed && "lg:w-18 lg:px-3",
          )}
          aria-label="Navegación del panel"
        >
          <div
            className={cn(
              "flex items-center justify-between gap-2 px-2",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <ZewaHomeLink
              tone="onDark"
              wordmarkClassName={collapsed ? HIDDEN_WHEN_COLLAPSED : undefined}
            />
            {brandBadge && <div className={cn(collapsed && "lg:hidden")}>{brandBadge}</div>}
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-white lg:hidden"
              onClick={shell.closeMenu}
              aria-label="Cerrar menú"
            >
              <X />
            </Button>
          </div>
          {sidebarHeader && <div className={cn(collapsed && "lg:hidden")}>{sidebarHeader}</div>}
          {navigation}
          <div className="mt-auto flex flex-col gap-3">
            <p className={cn("px-2 text-xs text-mist", collapsed && "lg:hidden")}>{footerLabel}</p>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "hidden justify-start gap-3 px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-white lg:flex",
                collapsed && "justify-center px-0",
              )}
              onClick={toggle}
              aria-label={toggleLabel}
              aria-expanded={!collapsed}
              title={toggleLabel}
            >
              <ToggleIcon className="size-4" aria-hidden="true" />
              <span className={cn(collapsed && "sr-only")}>Colapsar</span>
            </Button>
          </div>
        </aside>

        {menuOpen && (
          <div
            className="fixed inset-0 z-30 bg-navy-deep/40 lg:hidden"
            onClick={shell.closeMenu}
            aria-hidden="true"
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
            >
              <Menu />
            </Button>
            <div className="ml-auto min-w-0">{userMenu}</div>
          </header>
          <main className="flex flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>
    </ShellContext>
  );
}

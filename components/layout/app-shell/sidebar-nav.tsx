"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { HIDDEN_WHEN_COLLAPSED, useShell } from "./shell-context";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Solo activo en la ruta exacta (p. ej. el inicio de una zona). */
  exact?: boolean;
}

export interface NavSection {
  /** Título del grupo; sin título los ítems van sueltos. */
  title?: string;
  items: readonly NavItem[];
}

export function isNavItemActive(pathname: string | null, { href, exact }: NavItem): boolean {
  if (pathname === href) return true;
  return !exact && (pathname?.startsWith(`${href}/`) ?? false);
}

/**
 * Href del ítem activo: si varios coinciden (`/procesos` y `/procesos/configuracion`),
 * gana el más específico.
 */
export function activeHref(pathname: string | null, items: readonly NavItem[]): string | undefined {
  return items
    .filter((item) => isNavItemActive(pathname, item))
    .reduce<string | undefined>(
      (best, { href }) => (best === undefined || href.length > best.length ? href : best),
      undefined,
    );
}

/** Navegación de la barra lateral. Lee la ruta actual (dato de runtime) dentro de `<Suspense>`. */
export function SidebarNav({ sections }: { sections: readonly NavSection[] }) {
  return (
    <Suspense fallback={<NavigationLinks sections={sections} pathname={null} />}>
      <CurrentNavigation sections={sections} />
    </Suspense>
  );
}

function CurrentNavigation({ sections }: { sections: readonly NavSection[] }) {
  return <NavigationLinks sections={sections} pathname={usePathname()} />;
}

function NavigationLinks({
  sections,
  pathname,
}: {
  sections: readonly NavSection[];
  pathname: string | null;
}) {
  const { collapsed, closeMenu } = useShell();
  const currentHref = activeHref(pathname, sections.flatMap(({ items }) => items));

  return (
    <nav className="-mx-1 flex flex-col gap-5 overflow-y-auto px-1">
      {sections.map((section, index) => (
        <div key={section.title ?? index} className="flex flex-col gap-1">
          {section.title && (
            <span
              className={cn(
                "px-3 pb-1 text-[0.6875rem] font-bold uppercase tracking-wider text-mist",
                collapsed && "lg:sr-only",
              )}
            >
              {section.title}
            </span>
          )}
          <ul className="flex flex-col gap-1">
            {section.items.map((item) => {
              const active = item.href === currentHref;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-white",
                      active && "bg-sidebar-accent text-white",
                      collapsed && "lg:justify-center lg:px-0",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className={cn(collapsed && HIDDEN_WHEN_COLLAPSED)}>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

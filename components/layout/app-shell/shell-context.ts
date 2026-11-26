"use client";

import { createContext, useContext } from "react";

export interface ShellState {
  /** Barra lateral colapsada a solo iconos (escritorio). */
  collapsed: boolean;
  /** Cierra el cajón de navegación (móvil) al navegar. */
  closeMenu: () => void;
}

export const ShellContext = createContext<ShellState>({
  collapsed: false,
  closeMenu: () => undefined,
});

export const useShell = () => useContext(ShellContext);

/** Oculta un elemento solo en escritorio con la barra colapsada (en móvil el cajón va siempre expandido). */
export const HIDDEN_WHEN_COLLAPSED = "lg:sr-only";

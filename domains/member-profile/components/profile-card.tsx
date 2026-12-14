import type { ReactNode } from "react";

interface ProfileCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** Tarjeta de una sección de «Mi perfil». */
export function ProfileCard({ title, description, children }: ProfileCardProps) {
  return (
    <section className="flex flex-col gap-5 rounded-card border border-line bg-white p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="type-h4 text-navy">{title}</h2>
        {description && <p className="text-sm text-ink-soft">{description}</p>}
      </header>
      {children}
    </section>
  );
}

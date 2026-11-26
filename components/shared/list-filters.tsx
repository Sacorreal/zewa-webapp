"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ALL = "ALL";
const SEARCH_DEBOUNCE_MS = 350;

export interface FilterOption {
  value: string;
  label: string;
}

export interface SelectFilter {
  /** Parámetro de la URL que controla. */
  param: string;
  /** Nombre accesible del selector. */
  label: string;
  options: readonly FilterOption[];
  /** Si existe, agrega la opción «todos», que quita el parámetro de la URL. */
  allLabel?: string;
  className?: string;
}

interface ListFiltersProps {
  searchLabel: string;
  searchPlaceholder: string;
  selects?: readonly SelectFilter[];
}

/** Búsqueda y filtros de un listado, reflejados en la URL (enlazable y compartible). */
export function ListFilters({ searchLabel, searchPlaceholder, selects = [] }: ListFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  function updateQuery(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  useEffect(() => {
    if (search === (searchParams.get("search") ?? "")) return;
    const timer = setTimeout(() => updateQuery({ search: search.trim() || null }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo reacciona al texto escrito
  }, [search]);

  return (
    <div
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
      aria-busy={pending}
      role="search"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchLabel}
          className="bg-white pl-9"
        />
      </div>
      {selects.map((filter) => (
        <FilterSelect
          key={filter.param}
          filter={filter}
          value={searchParams.get(filter.param)}
          onChange={(value) => updateQuery({ [filter.param]: value })}
        />
      ))}
    </div>
  );
}

function FilterSelect({
  filter,
  value,
  onChange,
}: {
  filter: SelectFilter;
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  const items = filter.allLabel
    ? [{ value: ALL, label: filter.allLabel }, ...filter.options]
    : filter.options;
  const fallback = filter.allLabel ? ALL : filter.options[0]?.value;

  return (
    <Select
      items={items}
      value={value ?? fallback}
      onValueChange={(next) => onChange(next === ALL ? null : String(next))}
    >
      <SelectTrigger
        className={cn("w-full bg-white sm:w-56", filter.className)}
        aria-label={filter.label}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

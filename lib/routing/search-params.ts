/** `searchParams` de una página del App Router. */
export type SearchParams = Record<string, string | string[] | undefined>;

/** Primer valor de cada parámetro (los repetidos llegan como arreglo). */
export function firstValues(params: SearchParams): Record<string, string | undefined> {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
}

/** Enlace a otra página del listado conservando los filtros actuales. */
export function pageHref(pathname: string, params: SearchParams, page: number): string {
  const next = new URLSearchParams(
    Object.entries(firstValues(params)).filter((entry): entry is [string, string] =>
      Boolean(entry[1]),
    ),
  );
  next.set("page", String(page));
  return `${pathname}?${next.toString()}`;
}

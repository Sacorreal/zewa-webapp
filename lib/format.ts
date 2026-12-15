const dateTimeFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeZone: "America/Bogota",
});

/** Fecha y hora en horario de Colombia; `—` si no hay valor. */
export function formatDateTime(value: string | null | undefined): string {
  return value ? dateTimeFormatter.format(new Date(value)) : "—";
}

export function formatDate(value: string | null | undefined): string {
  return value ? dateFormatter.format(new Date(value)) : "—";
}

const calendarDateFormatter = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "UTC" });

/** Fecha de calendario sin hora (`2026-03-15` → «15 de marzo de 2026»), sin corrimiento por zona horaria. */
export function formatCalendarDate(value: string | null | undefined): string {
  return value ? calendarDateFormatter.format(new Date(`${value}T00:00:00Z`)) : "—";
}

/** Años cumplidos hoy (en Colombia) de quien nació en `birthDate` (`AAAA-MM-DD`). */
export function ageFrom(birthDate: string): number {
  const [year, month, day] = birthDate.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = todayInColombia().split("-").map(Number);
  const hadBirthday = todayMonth > month || (todayMonth === month && todayDay >= day);
  return todayYear - year - (hadBirthday ? 0 : 1);
}

/** Hoy en Colombia, como `AAAA-MM-DD` (valor por defecto de un `<input type="date">`). */
export function todayInColombia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
}

/** Colombia no tiene horario de verano: su desfase con UTC es fijo. */
const COLOMBIA_UTC_OFFSET = "-05:00";

/**
 * Valor de un `<input type="datetime-local">` (`AAAA-MM-DDTHH:mm`) leído como
 * hora de Colombia, en ISO 8601 con su zona.
 */
export function colombiaLocalDateTimeToIso(value: string): string {
  return `${value}:00${COLOMBIA_UTC_OFFSET}`;
}

/** Instante → valor de un `<input type="datetime-local">` en hora de Colombia. */
export function toColombiaLocalDateTime(instant: Date): string {
  const shifted = new Date(instant.getTime() - 5 * 3_600_000);
  return shifted.toISOString().slice(0, 16);
}

const LOCALE = "es-CO";
/** Números romanos de I a XXXIX (etapas, torres): se conservan en mayúscula. */
const ROMAN_NUMERAL = /^x{0,3}(ix|iv|v?i{0,3})$/;

/** «CONJUNTO los PINOS etapa ii» → «Conjunto Los Pinos Etapa II». */
export function toTitleCase(value: string): string {
  return value.toLocaleLowerCase(LOCALE).replace(/\p{L}+/gu, (word) =>
    ROMAN_NUMERAL.test(word)
      ? word.toLocaleUpperCase(LOCALE)
      : word.charAt(0).toLocaleUpperCase(LOCALE) + word.slice(1),
  );
}

const BYTE_UNITS = ["B", "KB", "MB", "GB"] as const;
const sizeFormatter = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });

/** 2621440 → «2,5 MB». */
export function formatFileSize(bytes: number): string {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < BYTE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${sizeFormatter.format(value)} ${BYTE_UNITS[unit]}`;
}

const PESOS_FORMATTER = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** Valor en pesos colombianos sin decimales («$ 1.750.905»). */
export const formatPesos = (value: number): string => PESOS_FORMATTER.format(value);

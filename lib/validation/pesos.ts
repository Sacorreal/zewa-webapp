/** Pesos enteros con separador de miles opcional, como el CSV (`$ 350.000` → 350000). */
const PESOS_PATTERN = /^(\d+|\d{1,3}(\.\d{3})+|\d{1,3}(,\d{3})+)$/;

/** Convierte un valor en pesos escrito a mano; vacío → `null`, formato inválido → `NaN`. */
export const parsePesos = (value: string | number | null): number | null => {
  if (typeof value !== "string") return value;
  const cleaned = value.replace("$", "").replace(/\s+/g, "");
  if (cleaned === "") return null;
  return PESOS_PATTERN.test(cleaned) ? Number(cleaned.replace(/[.,]/g, "")) : Number.NaN;
};

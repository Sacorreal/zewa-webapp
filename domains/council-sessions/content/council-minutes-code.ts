/** `ACTA-CA-AAAA-NNN` (espejo de `formatCouncilMinutesCode` de zewa-api). */
export const formatCouncilMinutesCode = (year: number, number: number) =>
  `ACTA-CA-${year}-${String(number).padStart(3, "0")}`;

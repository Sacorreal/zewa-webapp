/** Atributo `accept` de los campos que solo admiten PDF. */
export const PDF_ACCEPT_ATTRIBUTE = ".pdf,application/pdf";
export const PDF_FORMATS_LABEL = "Solo PDF";

/** Validación de cortesía (tipo o extensión); el API comprueba la firma del archivo. */
export const isPdfFile = (file: File): boolean =>
  file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

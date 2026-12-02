import "server-only";
import { parseInput } from "@/lib/actions/parse-input";
import { csvFileSchema } from "@/lib/forms/csv-import";

/** Cuerpo multipart de una carga masiva: valida el CSV y lo envía en el campo `file`. */
export function csvUploadBody(formData: FormData): FormData {
  const body = new FormData();
  body.set("file", parseInput(csvFileSchema, formData.get("file")));
  return body;
}

/** Respuesta de un Route Handler que descarga un CSV (p. ej. una plantilla de zewa-api). */
export function csvAttachment(content: ArrayBuffer, fileName: string): Response {
  return new Response(content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}

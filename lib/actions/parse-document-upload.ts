import { documentEditSchema, namedDocumentSchema } from "@/lib/validation/document";
import { optionalFile, parseInput } from "./parse-input";

const readDocumentFields = (formData: FormData) => ({
  name: formData.get("name"),
  file: optionalFile(formData.get("file")),
});

/** Cuerpo multipart que espera zewa-api (`name` y, si hay, `file`). */
function toApiBody({ name, file }: { name: string; file?: File }): FormData {
  const body = new FormData();
  body.set("name", name);
  if (file) body.set("file", file);
  return body;
}

/** Alta de un documento individual: nombre y archivo obligatorios. */
export function parseDocumentUpload(formData: FormData): FormData {
  return toApiBody(parseInput(namedDocumentSchema, readDocumentFields(formData)));
}

/** Edición: nombre obligatorio y archivo opcional (reemplaza al actual). */
export function parseDocumentEdit(formData: FormData): FormData {
  return toApiBody(parseInput(documentEditSchema, readDocumentFields(formData)));
}

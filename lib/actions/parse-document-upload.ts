import { namedDocumentSchema } from "@/lib/validation/document";
import { optionalFile, parseInput } from "./parse-input";

/**
 * Valida en la Server Action un documento individual (`name` + `file`) y arma
 * el cuerpo que espera zewa-api con los mismos campos.
 */
export function parseDocumentUpload(formData: FormData): FormData {
  const { name, file } = parseInput(namedDocumentSchema, {
    name: formData.get("name"),
    file: optionalFile(formData.get("file")),
  });
  const body = new FormData();
  body.set("name", name);
  body.set("file", file);
  return body;
}

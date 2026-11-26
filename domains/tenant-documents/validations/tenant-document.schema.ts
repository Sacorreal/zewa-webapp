import { z } from "zod";

export { namedDocumentSchema as addDocumentSchema } from "@/lib/validation/document";
export type { NamedDocumentInput as AddDocumentInput } from "@/lib/validation/document";

export const documentIdSchema = z.uuid();

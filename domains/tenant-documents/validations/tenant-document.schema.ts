import { z } from "zod";

export {
  documentEditSchema as editDocumentSchema,
  namedDocumentSchema as addDocumentSchema,
} from "@/lib/validation/document";
export type {
  DocumentEditInput as EditDocumentInput,
  NamedDocumentInput as AddDocumentInput,
} from "@/lib/validation/document";

export const documentIdSchema = z.uuid();

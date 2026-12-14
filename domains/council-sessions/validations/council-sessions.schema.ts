import { z } from "zod";
import { nextNumberRequestShape } from "@/lib/validation/yearly-numbering";

/** Lo que viaja a zewa-api al configurar el consecutivo de las actas. */
export const councilMinutesNumberingRequestSchema = z.object(nextNumberRequestShape);
export type CouncilMinutesNumberingRequest = z.infer<typeof councilMinutesNumberingRequestSchema>;

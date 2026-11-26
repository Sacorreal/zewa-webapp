import type { Occupant } from "@/domains/properties/types/property.types";
import type { Paginated } from "@/lib/api/paginated";

export type CensusList = Paginated<Occupant>;

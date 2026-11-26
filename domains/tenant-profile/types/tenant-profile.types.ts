/** Perfil del conjunto (`GET /tenant/profile`). El NIT es de solo lectura. */
export interface TenantProfile {
  id: string;
  name: string;
  taxId: string;
  address: string | null;
  city: string | null;
  phone: string | null;
  contactEmail: string | null;
  logoUrl: string | null;
}

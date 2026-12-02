import type { RoleTermsValues } from "./role-terms-fields";

export const EMPTY_TERMS: Required<Omit<RoleTermsValues, "file">> & { file: undefined } = {
  startsOn: "",
  endsOn: "",
  notes: "",
  counterpartyType: "",
  counterpartyName: "",
  counterpartyTaxId: "",
  contractSubject: "",
  contractReference: "",
  file: undefined,
};

export const EMPTY_PERSON = {
  email: "",
  firstName: "",
  lastName: "",
  documentType: "",
  documentNumber: "",
  phone: "",
};

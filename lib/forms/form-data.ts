/** Arma un `FormData` para una Server Action omitiendo los valores `undefined`. */
export function toFormData(
  entries: Record<string, string | File | null | undefined>,
): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    if (value !== undefined && value !== null) formData.set(key, value);
  }
  return formData;
}

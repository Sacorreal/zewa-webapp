type FormDataValue = string | File;

/**
 * Arma un `FormData` para una Server Action omitiendo los valores `undefined`.
 * Un arreglo se envía como el mismo campo repetido, en orden.
 */
export function toFormData(
  entries: Record<string, FormDataValue | readonly FormDataValue[] | null | undefined>,
): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(entries)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value as readonly FormDataValue[]) formData.append(key, item);
    } else {
      formData.set(key, value as FormDataValue);
    }
  }
  return formData;
}

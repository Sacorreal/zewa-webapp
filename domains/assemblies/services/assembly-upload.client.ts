import axios from "axios";
import type { DocumentUploadTarget } from "../types/assembly.types";

export const UPLOAD_FAILED_MESSAGE =
  "No se pudo subir el archivo. Revisa tu conexión e inténtalo de nuevo.";

/**
 * `PUT` del archivo directo al storage con la URL prefirmada de zewa-api: ni Next
 * ni el API reciben el binario (las grabaciones pueden pesar varios GB).
 */
export async function putFileToStorage(
  target: DocumentUploadTarget,
  file: File,
  onProgress: (percent: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  try {
    await axios.put(target.uploadUrl, file, {
      headers: { "Content-Type": target.contentType },
      timeout: 0,
      signal,
      onUploadProgress: ({ loaded, total }) =>
        onProgress(Math.round((loaded / (total ?? file.size)) * 100)),
    });
  } catch (error) {
    if (axios.isCancel(error)) throw error;
    throw new Error(UPLOAD_FAILED_MESSAGE);
  }
}

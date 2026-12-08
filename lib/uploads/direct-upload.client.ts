import axios from "axios";

export const UPLOAD_FAILED_MESSAGE =
  "No se pudo subir el archivo. Revisa tu conexión e inténtalo de nuevo.";

/** URL prefirmada que entrega zewa-api para subir un archivo directo al storage. */
export interface DirectUploadTarget {
  uploadUrl: string;
  contentType: string;
}

/** Lo que zewa-api espera saber del archivo antes de reservar la subida. */
export const declaredFile = (file: File) => ({
  fileName: file.name,
  contentType: file.type,
  sizeBytes: file.size,
});

/**
 * `PUT` del archivo directo al storage con la URL prefirmada de zewa-api: ni Next
 * ni el API reciben el binario (las grabaciones pueden pesar varios GB).
 */
export async function putFileToStorage(
  target: DirectUploadTarget,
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

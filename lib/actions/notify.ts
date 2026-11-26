import { toast } from "sonner";

/** `onError` común de las mutaciones: muestra el mensaje devuelto por la acción. */
export const notifyError = (error: Error) => toast.error(error.message);

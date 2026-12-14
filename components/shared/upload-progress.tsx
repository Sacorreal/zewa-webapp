/** Barra de progreso del `PUT` al storage; al llegar a 100 % zewa-api verifica el archivo. */
export function UploadProgress({ progress }: { progress: number }) {
  return (
    <div className="flex flex-col gap-1.5" role="status" aria-live="polite">
      <div className="h-2 overflow-hidden rounded-full bg-subtle">
        <div className="h-full rounded-full bg-petrol transition-[width]" style={{ width: `${progress}%` }} />
      </div>
      <span className="text-xs text-ink-soft tabular-nums">
        {progress < 100 ? `Subiendo… ${progress} %` : "Verificando el archivo…"}
      </span>
    </div>
  );
}

import { useCallback, useEffect, useState } from "react";
import { exportPdf } from "../features/presentation";
import type { Presentation } from "../shared/types/presentation";

function usePdfExport() {
  const [request, setRequest] = useState<Presentation | null>(null);
  const [error, setError] = useState(false);

  const exportToPdf = useCallback((presentation: Presentation) => {
    if (!presentation.slides.length) return;
    setError(false);
    setRequest((current) => current ?? presentation);
  }, []);

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const { signal } = controller;

    exportPdf(request, signal)
      .catch(() => {
        if (!signal.aborted) setError(true);
      })
      .finally(() => {
        if (!signal.aborted) setRequest(null);
      });

    return () => controller.abort();
  }, [request]);

  return {
    exportToPdf,
    exportingPdf: request !== null,
    error,
    clearError: () => setError(false),
  };
}

export { usePdfExport };
export type PdfExport = ReturnType<typeof usePdfExport>;

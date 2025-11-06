"use client";

import { useEffect, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.mjs';

(pdfjs as any).GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

export default function Reader({ pdfUrl }: { pdfUrl: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [page, setPage] = useState(1);
  const [numPages, setNumPages] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      const loadingTask = pdfjs.getDocument(pdfUrl);
      const pdf = await loadingTask.promise;
      if (cancelled) return;
      setNumPages(pdf.numPages);
      const p = await pdf.getPage(page);
      const viewport = p.getViewport({ scale: 1.25 });
      const canvas = canvasRef.current!;
      const context = canvas.getContext('2d')!;
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      const renderContext = { canvasContext: context, viewport } as any;
      await p.render(renderContext).promise;
    };
    render();
    return () => {
      cancelled = true;
    };
  }, [pdfUrl, page]);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Page {page} {numPages ? `of ${numPages}` : ''}
        </div>
        <div className="flex gap-2">
          <button className="rounded border px-2 py-1" onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Prev
          </button>
          <button className="rounded border px-2 py-1" onClick={() => setPage((p) => (numPages ? Math.min(numPages, p + 1) : p + 1))}>
            Next
          </button>
        </div>
      </div>
      <canvas ref={canvasRef} className="w-full rounded border bg-white" />
    </div>
  );
}

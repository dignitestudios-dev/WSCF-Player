"use client";

// Loaded only when someone opens the viewer: PDF.js is large and browser-only.
import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { Skeleton } from "@/components/ui/skeleton";

// Must be set in the module that renders <Document>, and must be the same
// (legacy) build as the alias in next.config.ts.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MAX_PAGE_WIDTH = 880;
// US Letter, until a page has told us its real shape.
const DEFAULT_RATIO = 11 / 8.5;

/**
 * One page, drawn only while it is on or near the screen. A long results
 * document drawn all at once runs a phone out of canvas memory.
 */
function LazyPage({ pageNumber, width }: { pageNumber: number; width: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);
  const [ratio, setRatio] = useState(DEFAULT_RATIO);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsNear(entry.isIntersecting),
      { root: node.closest("[data-pdf-scroll]"), rootMargin: "100% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="mx-auto bg-white shadow-sm"
      style={{ width, minHeight: width * ratio }}
    >
      {isNear ? (
        <Page
          pageNumber={pageNumber}
          width={width}
          // Capped: a 3x screen would triple each canvas for no visible gain.
          devicePixelRatio={Math.min(window.devicePixelRatio || 1, 2)}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          loading={null}
          onLoadSuccess={(page) =>
            setRatio(page.originalHeight / page.originalWidth)
          }
        />
      ) : null}
    </div>
  );
}

export default function ResultDocumentPages({
  url,
  failure,
}: {
  url: string;
  failure: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      const next = Math.floor(
        Math.min(entry.contentRect.width, MAX_PAGE_WIDTH),
      );
      // A hidden box measures zero; dropping the pages for that would lose the
      // reader's place.
      if (next > 0) setWidth(next);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const loading = <Skeleton className="mx-auto h-[70dvh] w-full max-w-[880px]" />;

  return (
    <div ref={ref} className="w-full">
      <Document
        file={url}
        // By default react-pdf suspends while a page loads. That reaches the
        // boundary around the whole viewer, so each new page swapped the viewer
        // for its placeholder and threw the reader back to the top.
        suspense={false}
        loading={loading}
        error={failure}
        onLoadSuccess={({ numPages }) => setPageCount(numPages)}
        className="flex flex-col gap-3"
      >
        {width > 0
          ? Array.from({ length: pageCount }, (_, index) => (
              <LazyPage key={index} pageNumber={index + 1} width={width} />
            ))
          : null}
      </Document>
    </div>
  );
}

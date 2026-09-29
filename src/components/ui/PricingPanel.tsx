"use client";

import { useMemo, useState } from "react";

import { EstimatePreviewModal } from "@/components/ui/EstimatePreviewModal";
import {
  buildEstimateDocument,
  captureScenePreview,
  formatCurrency,
  type EstimateDocument,
} from "@/lib/estimate";
import { buildPriceQuote } from "@/lib/pricing";
import { useSceneStore } from "@/store/sceneStore";

/** Independent pricing/quote panel — not coupled to the renderer. */
export function PricingPanel() {
  const objects = useSceneStore((state) => state.objects);
  const room = useSceneStore((state) => state.room);
  const configurationName = useSceneStore((state) => state.configurationName);
  const clearSelection = useSceneStore((state) => state.clearSelection);
  const quote = useMemo(() => buildPriceQuote(objects), [objects]);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [estimate, setEstimate] = useState<EstimateDocument | null>(null);

  const openPreview = async () => {
    if (busy) {
      return;
    }

    setBusy(true);
    setStatus(null);

    // Drop selection highlight / gizmo so the preview matches the final view.
    clearSelection();
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });

    try {
      const previewDataUrl = captureScenePreview();
      setEstimate(
        buildEstimateDocument({
          configurationName,
          room,
          objects,
          previewDataUrl,
        }),
      );
      setStatus(
        previewDataUrl
          ? null
          : "Preview ready — scene capture unavailable",
      );
    } catch {
      setStatus("Could not build estimate preview");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <section className="border-b border-slate-800 px-3 py-3">
        <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Quote
        </h2>

        {quote.lines.length === 0 ? (
          <p className="text-[11px] text-slate-500">
            No priced items in the scene
          </p>
        ) : (
          <div className="max-h-40 space-y-1 overflow-y-auto text-[11px]">
            {quote.lines.map((line) => (
              <div
                key={line.id}
                className={`flex items-baseline justify-between gap-2 ${
                  line.kind === "product" ? "text-slate-200" : "text-slate-400"
                }`}
              >
                <span className="truncate">{line.label}</span>
                <span className="shrink-0 font-mono">
                  {formatCurrency(line.amount)}
                </span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-slate-700 pt-2 text-xs font-semibold text-slate-100">
              <span>Estimated total</span>
              <span className="font-mono">{formatCurrency(quote.total)}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => {
            void openPreview();
          }}
          className="mt-3 w-full rounded border border-sky-700/70 bg-sky-500/10 px-2 py-1.5 text-[11px] font-medium text-sky-100 hover:border-sky-500 disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? "Preparing preview…" : "Preview estimate"}
        </button>

        {status ? (
          <p className="mt-2 text-[11px] text-slate-400">{status}</p>
        ) : (
          <p className="mt-2 text-[11px] text-slate-500">
            Preview the final view and quotation, then save a PDF.
          </p>
        )}
      </section>

      {estimate ? (
        <EstimatePreviewModal
          document={estimate}
          onClose={() => setEstimate(null)}
          onSaved={() => {
            setStatus("PDF saved");
            setEstimate(null);
          }}
        />
      ) : null}
    </>
  );
}

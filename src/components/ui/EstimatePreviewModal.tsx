"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

import {
  COMPANY_LEGAL_NAME,
  COMPANY_NAME,
  COMPANY_TAGLINE,
} from "@/constants/brand";
import {
  downloadEstimatePdf,
  formatCurrency,
  type EstimateDocument,
} from "@/lib/estimate";

type EstimatePreviewModalProps = {
  document: EstimateDocument;
  onClose: () => void;
  onSaved?: () => void;
};

/** On-screen estimate preview with an explicit Save PDF action (no print). */
export function EstimatePreviewModal({
  document: estimate,
  onClose,
  onSaved,
}: EstimatePreviewModalProps) {
  const [saving, setSaving] = useState(false);

  if (typeof document === "undefined") {
    return null;
  }

  const handleSave = () => {
    setSaving(true);
    try {
      downloadEstimatePdf(estimate);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Estimate preview"
    >
      <div className="w-full max-w-3xl rounded-xl bg-white text-slate-900 shadow-2xl">
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div>
            <p className="text-sm font-medium text-slate-800">Estimate preview</p>
            <p className="text-[11px] text-slate-500">
              Review the view and quote, then save the PDF.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save PDF"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>

        <div className="px-4 py-5 sm:px-6 sm:py-6">
          <header className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div>
              <p className="mb-1 text-[11px] uppercase tracking-[0.08em] text-slate-500">
                {COMPANY_LEGAL_NAME}
              </p>
              <p className="text-xl font-bold tracking-wide text-slate-900">
                {COMPANY_NAME}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{COMPANY_TAGLINE}</p>
              <h1 className="mt-2 text-lg font-semibold text-slate-800">
                {estimate.configurationName}
              </h1>
            </div>
            <div className="text-right text-xs leading-relaxed text-slate-500">
              <div>Generated {estimate.generatedAt}</div>
              <div>
                {estimate.productCount} products · {estimate.componentCount}{" "}
                components
              </div>
            </div>
          </header>

          <div className="mb-5 grid gap-4 md:grid-cols-[1.4fr_1fr]">
            <section className="overflow-hidden rounded-lg border border-slate-200">
              <h2 className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Final view
              </h2>
              {estimate.previewDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={estimate.previewDataUrl}
                  alt="Scene preview"
                  className="block w-full bg-[#0f1115]"
                />
              ) : (
                <div className="grid min-h-[200px] place-items-center bg-slate-50 text-sm text-slate-500">
                  Scene preview unavailable
                </div>
              )}
            </section>

            <section className="overflow-hidden rounded-lg border border-slate-200">
              <h2 className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Room summary
              </h2>
              <div className="space-y-2 px-3 py-3 text-sm leading-relaxed text-slate-700">
                <div>
                  <span className="font-semibold text-slate-900">Room</span> —{" "}
                  {estimate.roomName}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Type</span> —{" "}
                  {estimate.roomType}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Size</span> —{" "}
                  {estimate.roomSize}
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Quote total</span>{" "}
                  — {formatCurrency(estimate.total)}
                </div>
              </div>
            </section>
          </div>

          <section className="overflow-hidden rounded-lg border border-slate-200">
            <h2 className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Quotation
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2 font-semibold">Item</th>
                  <th className="px-3 py-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {estimate.lines.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-3 py-4 text-slate-500">
                      No priced items in this configuration.
                    </td>
                  </tr>
                ) : (
                  estimate.lines.map((line) => (
                    <tr
                      key={line.id}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <td
                        className={`px-3 py-2 ${
                          line.kind === "product"
                            ? "font-semibold text-slate-900"
                            : "pl-7 text-slate-600"
                        }`}
                      >
                        {line.label.trim()}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-800">
                        {formatCurrency(line.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td className="px-3 py-3 text-base font-bold text-slate-900">
                    Estimated total
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-base font-bold tabular-nums text-slate-900">
                    {formatCurrency(estimate.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </section>
        </div>
      </div>
    </div>,
    document.body,
  );
}

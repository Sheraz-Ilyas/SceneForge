import { jsPDF } from "jspdf";

import {
  COMPANY_LEGAL_NAME,
  COMPANY_NAME,
  COMPANY_TAGLINE,
} from "@/constants/brand";
import { buildPriceQuote, type PriceLineItem } from "@/lib/pricing";
import type { RoomConfig, SceneObject } from "@/types/scene";

export type EstimatePayload = {
  configurationName: string;
  room: RoomConfig;
  objects: SceneObject[];
  previewDataUrl: string | null;
};

export type EstimateDocument = {
  title: string;
  configurationName: string;
  generatedAt: string;
  roomName: string;
  roomType: string;
  roomSize: string;
  productCount: number;
  componentCount: number;
  lines: PriceLineItem[];
  total: number;
  previewDataUrl: string | null;
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildEstimateDocument(
  payload: EstimatePayload,
): EstimateDocument {
  const quote = buildPriceQuote(payload.objects);
  const products = quote.lines.filter((line) => line.kind === "product");
  const components = quote.lines.filter((line) => line.kind === "component");

  return {
    title: `${COMPANY_NAME} Estimate`,
    configurationName:
      payload.configurationName.trim() || "Untitled configuration",
    generatedAt: new Date().toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    roomName: payload.room.name,
    roomType: payload.room.type.replace(/-/g, " "),
    roomSize: `${payload.room.width} x ${payload.room.depth} x ${payload.room.height} m`,
    productCount: products.length,
    componentCount: components.length,
    lines: quote.lines,
    total: quote.total,
    previewDataUrl: payload.previewDataUrl,
  };
}

/**
 * Capture the editor WebGL view as a downscaled JPEG.
 * Downscaling keeps PDF size manageable on retina canvases.
 */
export function captureScenePreview(maxWidth = 1280): string | null {
  const source = document.querySelector<HTMLCanvasElement>(
    "[data-sceneforge-canvas] canvas",
  );
  if (!source || source.width === 0 || source.height === 0) {
    return null;
  }

  try {
    const scale = Math.min(1, maxWidth / source.width);
    if (scale >= 0.999) {
      return source.toDataURL("image/jpeg", 0.85);
    }

    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const context = offscreen.getContext("2d");
    if (!context) {
      return source.toDataURL("image/jpeg", 0.85);
    }

    context.drawImage(source, 0, 0, width, height);
    return offscreen.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

function slugifyFilename(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "estimate";
}

function ensureSpace(pdf: jsPDF, y: number, needed: number): number {
  const pageHeight = pdf.internal.pageSize.getHeight();
  if (y + needed <= pageHeight - 16) {
    return y;
  }

  pdf.addPage();
  return 18;
}

/** Build and download a PDF estimate (no print dialog). */
export function downloadEstimatePdf(estimate: EstimateDocument): void {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.setTextColor(100);
  pdf.text(COMPANY_LEGAL_NAME.toUpperCase(), margin, y);

  y += 5;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.text(COMPANY_TAGLINE, margin, y);

  y += 8;
  pdf.setFontSize(18);
  pdf.setFont("helvetica", "bold");
  pdf.setTextColor(17);
  pdf.text("Configuration estimate", margin, y);

  y += 7;
  pdf.setFontSize(13);
  pdf.setFont("helvetica", "normal");
  pdf.text(estimate.configurationName, margin, y);

  y += 6;
  pdf.setFontSize(9);
  pdf.setTextColor(100);
  pdf.text(`Generated ${estimate.generatedAt}`, margin, y);
  pdf.text(
    `${estimate.productCount} products  |  ${estimate.componentCount} components`,
    pageWidth - margin,
    y,
    { align: "right" },
  );

  y += 4;
  pdf.setDrawColor(17);
  pdf.setLineWidth(0.6);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Preview image
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(80);
  pdf.text("FINAL VIEW", margin, y);
  y += 4;

  if (estimate.previewDataUrl) {
    const maxImageHeight = 78;
    const props = pdf.getImageProperties(estimate.previewDataUrl);
    const ratio = props.width / Math.max(props.height, 1);
    let imageWidth = contentWidth;
    let imageHeight = imageWidth / ratio;
    if (imageHeight > maxImageHeight) {
      imageHeight = maxImageHeight;
      imageWidth = imageHeight * ratio;
    }

    y = ensureSpace(pdf, y, imageHeight + 4);
    pdf.addImage(
      estimate.previewDataUrl,
      "JPEG",
      margin,
      y,
      imageWidth,
      imageHeight,
    );
    y += imageHeight + 8;
  } else {
    y = ensureSpace(pdf, y, 12);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(120);
    pdf.text("Scene preview unavailable", margin, y + 4);
    y += 12;
  }

  // Room summary
  y = ensureSpace(pdf, y, 28);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(80);
  pdf.text("ROOM SUMMARY", margin, y);
  y += 6;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(30);
  const roomLines = [
    `Room: ${estimate.roomName}`,
    `Type: ${estimate.roomType}`,
    `Size: ${estimate.roomSize}`,
    `Quote total: ${formatCurrency(estimate.total)}`,
  ];
  for (const line of roomLines) {
    pdf.text(line, margin, y);
    y += 5;
  }

  y += 4;

  // Quotation table
  y = ensureSpace(pdf, y, 20);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.setTextColor(80);
  pdf.text("QUOTATION", margin, y);
  y += 3;
  pdf.setDrawColor(220);
  pdf.setLineWidth(0.3);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 6;

  pdf.setFontSize(9);
  pdf.setTextColor(100);
  pdf.text("Item", margin, y);
  pdf.text("Amount", pageWidth - margin, y, { align: "right" });
  y += 2;
  pdf.line(margin, y, pageWidth - margin, y);
  y += 6;

  if (estimate.lines.length === 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(120);
    pdf.text("No priced items in this configuration.", margin, y);
    y += 6;
  } else {
    for (const line of estimate.lines) {
      y = ensureSpace(pdf, y, 7);
      const isProduct = line.kind === "product";
      pdf.setFont("helvetica", isProduct ? "bold" : "normal");
      pdf.setTextColor(isProduct ? 20 : 90);
      const labelX = isProduct ? margin : margin + 4;
      const label = pdf.splitTextToSize(
        line.label.trim(),
        contentWidth - 32,
      ) as string[];
      pdf.text(label, labelX, y);
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(30);
      pdf.text(formatCurrency(line.amount), pageWidth - margin, y, {
        align: "right",
      });
      y += Math.max(5.5, label.length * 4.5);
    }
  }

  y += 2;
  y = ensureSpace(pdf, y, 12);
  pdf.setDrawColor(17);
  pdf.setLineWidth(0.5);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 7;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.setTextColor(17);
  pdf.text("Estimated total", margin, y);
  pdf.text(formatCurrency(estimate.total), pageWidth - margin, y, {
    align: "right",
  });

  y += 10;
  y = ensureSpace(pdf, y, 14);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor(120);
  const note = pdf.splitTextToSize(
    `This estimate is issued by ${COMPANY_LEGAL_NAME}. Prices are configuration estimates and may exclude tax, shipping, and installation.`,
    contentWidth,
  ) as string[];
  pdf.text(note, margin, y);

  const filename = `${slugifyFilename(COMPANY_NAME)}-${slugifyFilename(estimate.configurationName)}-estimate.pdf`;
  pdf.save(filename);
}

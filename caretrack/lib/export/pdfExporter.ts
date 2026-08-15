import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { saveAs } from "file-saver";

export interface PDFExportOptions {
  fileName: string;
  margin?: number;
  quality?: number;
  orientation?: "portrait" | "landscape";
  format?: "a4" | "letter";
}

/**
 * High-Resolution Multi-Page PDF Exporter
 * Captures an HTML element at retina quality and slices it cleanly
 * into A4-sized pages — suitable for printing and official distribution.
 */
export async function exportElementAsPDF(
  element: HTMLElement,
  options: PDFExportOptions
): Promise<Blob> {
  const {
    fileName,
    margin = 8,
    quality = 3,
    orientation = "portrait",
    format = "a4",
  } = options;

  // ── 1. Take a high-DPI snapshot of the element ───────────────────────────
  const canvas = await html2canvas(element, {
    scale: quality,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
    // Capture the full scrollable area, not just the visible viewport
    windowWidth: element.scrollWidth || 1200,
    windowHeight: element.scrollHeight,
    x: 0,
    y: 0,
    scrollX: 0,
    scrollY: 0,
    imageTimeout: 30000,
    onclone: (clonedDoc) => {
      // Force background-color on cloned element so CORS taint doesn't bleed
      const clonedEl = clonedDoc.querySelector("[data-pdf-target]");
      if (clonedEl) {
        (clonedEl as HTMLElement).style.backgroundColor = "#ffffff";
      }
    },
  });

  // ── 2. Set up jsPDF ──────────────────────────────────────────────────────
  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format,
    compress: true,
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const usableW = pageW - margin * 2;
  const usableH = pageH - margin * 2;

  const pxPerMm = canvas.width / usableW;
  const scaledTotalH = canvas.height / pxPerMm;

  // ── 3. Add a professional header footer to each page ──────────────────────
  const drawPageChrome = (pageNum: number, totalPages: number) => {
    // Thin brand line at top
    pdf.setDrawColor(29, 78, 216); // brand blue
    pdf.setLineWidth(0.6);
    pdf.line(margin, margin - 2, pageW - margin, margin - 2);

    // Footer: generated timestamp + page number
    pdf.setFontSize(7);
    pdf.setTextColor(156, 163, 175); // gray-400
    const timestamp = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    pdf.text(
      `Jerusalem Children's Home — CareTrack Report — ${timestamp}`,
      margin,
      pageH - margin + 3,
      { align: "left" }
    );
    pdf.text(`Page ${pageNum} of ${totalPages}`, pageW - margin, pageH - margin + 3, {
      align: "right",
    });

    // Footer line
    pdf.setDrawColor(229, 231, 235); // gray-200
    pdf.setLineWidth(0.3);
    pdf.line(margin, pageH - margin + 1, pageW - margin, pageH - margin + 1);
  };

  // ── 4. Slice canvas into pages ───────────────────────────────────────────
  const pxPerPage = usableH * pxPerMm;
  const totalPages = Math.ceil(canvas.height / pxPerPage);

  for (let page = 0; page < totalPages; page++) {
    if (page > 0) pdf.addPage();

    const yStart = page * pxPerPage;
    const sliceH = Math.min(pxPerPage, canvas.height - yStart);

    // Create a slice canvas for this page
    const sliceCanvas = document.createElement("canvas");
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = Math.ceil(sliceH);

    const ctx = sliceCanvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(canvas, 0, yStart, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
    }

    // Use PNG for first-pass quality, JPEG for sub-pages to save size
    const format = page === 0 ? "PNG" : "JPEG";
    const quality2 = page === 0 ? 1.0 : 0.92;
    const imgData =
      format === "PNG"
        ? sliceCanvas.toDataURL("image/png")
        : sliceCanvas.toDataURL("image/jpeg", quality2);

    const scaledSliceH = sliceH / pxPerMm;
    pdf.addImage(imgData, format, margin, margin, usableW, scaledSliceH);

    drawPageChrome(page + 1, totalPages);
  }

  // ── 5. Document metadata ─────────────────────────────────────────────────
  pdf.setProperties({
    title: fileName.replace(/[_-]/g, " "),
    subject: "CareTrack Official Report",
    author: "CareTrack Management System",
    creator: "Jerusalem Children's Home — CareTrack",
    keywords: "caretrack, report, children, welfare",
  });

  const safeName = fileName.endsWith(".pdf") ? fileName : `${fileName}.pdf`;
  pdf.save(safeName);

  return pdf.output("blob");
}

/**
 * High-Resolution PNG Exporter
 * 3× retina scaling, pure white background, transparent canvas border stripped.
 */
export async function exportElementAsPNG(
  element: HTMLElement,
  fileName: string,
  quality = 3
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: quality,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: element.scrollWidth || 1200,
    windowHeight: element.scrollHeight,
    x: 0,
    y: 0,
    scrollX: 0,
    scrollY: 0,
    imageTimeout: 30000,
  });

  // Add 16px white padding around the image so it doesn't look clipped
  const padded = document.createElement("canvas");
  const PAD = 32 * quality; // px at retina scale
  padded.width = canvas.width + PAD * 2;
  padded.height = canvas.height + PAD * 2;

  const ctx = padded.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f8fafc"; // slate-50 background
    ctx.fillRect(0, 0, padded.width, padded.height);
    ctx.drawImage(canvas, PAD, PAD);
  }

  const safeName = fileName
    .replace(/[^a-zA-Z0-9_\-\s]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 60);

  padded.toBlob(
    (blob) => {
      if (blob) {
        saveAs(blob, safeName.endsWith(".png") ? safeName : `${safeName}.png`);
      }
    },
    "image/png"
  );
}

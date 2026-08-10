import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// ─── Print card via browser print dialog ──────────────────────────────────────

export function printProfileCard(): void {
  window.print();
}

// ─── Export card as PDF using html2canvas + jsPDF ─────────────────────────────

export interface CardPDFOptions {
  fileName: string;
  format: "a4" | "id-card";
}

export async function exportCardAsPDF(
  element: HTMLElement,
  options: CardPDFOptions
): Promise<void> {
  const { fileName, format } = options;

  // Capture element
  const canvas = await html2canvas(element, {
    scale: 3, // high DPI for print quality
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.97);

  // Set PDF dimensions based on format
  let pdfWidth: number;
  let pdfHeight: number;
  let orientation: "portrait" | "landscape";

  if (format === "id-card") {
    // ID card — 85.6 × 54mm (ISO 7810 ID-1)
    pdfWidth = 85.6;
    pdfHeight = 54;
    orientation = "landscape";
  } else {
    // A4 portrait
    pdfWidth = 210;
    pdfHeight = 297;
    orientation = "portrait";
  }

  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: format === "id-card" ? [85.6, 54] : "a4",
  });

  // Calculate image dimensions to fit page
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  const ratio = imgWidth / imgHeight;

  let drawWidth = pdfWidth;
  let drawHeight = pdfWidth / ratio;

  if (drawHeight > pdfHeight) {
    drawHeight = pdfHeight;
    drawWidth = pdfHeight * ratio;
  }

  // Center on page
  const xOffset = (pdfWidth - drawWidth) / 2;
  const yOffset = (pdfHeight - drawHeight) / 2;

  pdf.addImage(
    imgData,
    "JPEG",
    xOffset,
    yOffset,
    drawWidth,
    drawHeight
  );

  const safeName = fileName
    .replace(/[^a-zA-Z0-9_\-\s]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 60);

  pdf.save(`${safeName}_profile_card.pdf`);
}

import { saveAs } from "file-saver";

// ─── Export CR80 Physical ID Card as PNG Image ───────────────────────────────

export async function exportIDCardAsPNG(
  element: HTMLElement,
  childName: string,
  suffix = "front"
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 3, // High DPI for crisp PNG
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const safeName = (childName || "child")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 40);

  canvas.toBlob((blob) => {
    if (blob) {
      saveAs(blob, `${safeName}_ID_card_${suffix}.png`);
    }
  }, "image/png");
}

// ─── Export CR80 Physical ID Card as PDF ─────────────────────────────────────

export async function exportIDCardAsPDF(
  frontElement: HTMLElement,
  backElement: HTMLElement | null,
  childName: string,
  includeBack = false
): Promise<void> {
  const CARD_W_MM = 85.6;
  const CARD_H_MM = 54;

  const frontCanvas = await html2canvas(frontElement, {
    scale: 3,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [CARD_W_MM, CARD_H_MM],
  });

  const frontImg = frontCanvas.toDataURL("image/png");
  pdf.addImage(frontImg, "PNG", 0, 0, CARD_W_MM, CARD_H_MM);

  if (includeBack && backElement) {
    const backCanvas = await html2canvas(backElement, {
      scale: 3,
      useCORS: true,
      allowTaint: false,
      backgroundColor: "#ffffff",
      logging: false,
    });

    pdf.addPage([CARD_W_MM, CARD_H_MM], "landscape");
    const backImg = backCanvas.toDataURL("image/png");
    pdf.addImage(backImg, "PNG", 0, 0, CARD_W_MM, CARD_H_MM);
  }

  const safeName = (childName || "child")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 40);

  pdf.save(`${safeName}_ID_card.pdf`);
}

// ─── Export A4 Print Sheet as PDF ────────────────────────────────────────────

export async function exportPrintSheetAsPDF(
  sheetElement: HTMLElement,
  childName: string,
  side: "front" | "back"
): Promise<void> {
  const canvas = await html2canvas(sheetElement, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  const imgData = canvas.toDataURL("image/png");
  pdf.addImage(imgData, "PNG", 0, 0, pageW, pageH);

  const safeName = (childName || "child")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .replace(/\s+/g, "_")
    .substring(0, 40);

  pdf.save(`${safeName}_ID_card_sheet_${side}.pdf`);
}

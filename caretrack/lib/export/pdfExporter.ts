import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export interface PDFExportOptions {
  fileName: string;
  margin?: number;
  quality?: number;
}

export async function exportElementAsPDF(
  element: HTMLElement,
  options: PDFExportOptions
): Promise<Blob> {
  const { fileName, margin = 10, quality = 2 } = options;

  // 1. Capture HTML element as canvas
  const canvas = await html2canvas(element, {
    scale: quality,
    useCORS: true,
    allowTaint: false,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: element.scrollWidth,
    windowHeight: element.scrollHeight,
  });

  // 2. Calculate dimensions for A4
  const imgData = canvas.toDataURL("image/jpeg", 0.95);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const usableWidth = pageWidth - margin * 2;
  const usableHeight = pageHeight - margin * 2;

  // 3. Calculate image dimensions to fit A4
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;
  const ratio = imgWidth / usableWidth;
  const scaledHeight = imgHeight / ratio;

  // 4. Handle multi-page if content is taller than one page
  if (scaledHeight <= usableHeight) {
    pdf.addImage(imgData, "JPEG", margin, margin, usableWidth, scaledHeight);
  } else {
    let yPosition = 0;
    const pageContentHeight = usableHeight * ratio;

    while (yPosition < imgHeight) {
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = imgWidth;
      pageCanvas.height = Math.min(
        pageContentHeight,
        imgHeight - yPosition
      );

      const ctx = pageCanvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(
          canvas,
          0,
          yPosition,
          imgWidth,
          pageCanvas.height,
          0,
          0,
          imgWidth,
          pageCanvas.height
        );
      }

      const pageImgData = pageCanvas.toDataURL("image/jpeg", 0.95);
      const pageImgHeight = pageCanvas.height / ratio;

      if (yPosition > 0) {
        pdf.addPage();
      }

      pdf.addImage(
        pageImgData,
        "JPEG",
        margin,
        margin,
        usableWidth,
        pageImgHeight
      );

      yPosition += pageContentHeight;
    }
  }

  // 5. Save PDF to device
  const safeName = fileName.endsWith(".pdf")
    ? fileName
    : `${fileName}.pdf`;
  pdf.save(safeName);

  // 6. Return as Blob for optional upload
  return pdf.output("blob");
}

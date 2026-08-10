import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { saveAs } from "file-saver";

// ─── Fetch DOCX template binary from URL ──────────────────────────────────────

export async function fetchTemplateAsArrayBuffer(
  url: string
): Promise<ArrayBuffer> {
  const response = await fetch(url, { mode: "cors" });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch template file: ${response.statusText}`
    );
  }

  return response.arrayBuffer();
}

// ─── Fill DOCX template with data and return Blob ─────────────────────────────

export async function fillDocxTemplate(
  templateUrl: string,
  data: Record<string, string>
): Promise<Blob> {
  // 1. Fetch template binary
  const arrayBuffer = await fetchTemplateAsArrayBuffer(templateUrl);

  // 2. Load into PizZip
  const zip = new PizZip(arrayBuffer);

  // 3. Initialize docxtemplater
  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    errorLogging: false,
  });

  // 4. Sanitize data — replace undefined/null with empty string
  const safeData: Record<string, string> = {};
  Object.keys(data).forEach((key) => {
    safeData[key] =
      data[key] !== undefined && data[key] !== null
        ? String(data[key])
        : "";
  });

  // 5. Render (inject data into placeholders)
  doc.render(safeData);

  // 6. Generate output as Blob
  const outputBlob = doc.getZip().generate({
    type: "blob",
    mimeType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    compression: "DEFLATE",
  });

  return outputBlob;
}

// ─── Download DOCX blob to user's device ──────────────────────────────────────

export function downloadDocx(blob: Blob, fileName: string): void {
  const safeName = fileName.endsWith(".docx")
    ? fileName
    : `${fileName}.docx`;
  saveAs(blob, safeName);
}

// ─── Full pipeline: fetch → fill → download ───────────────────────────────────

export async function exportFilledDocx(
  templateUrl: string,
  data: Record<string, string>,
  outputFileName: string
): Promise<Blob> {
  const blob = await fillDocxTemplate(templateUrl, data);
  downloadDocx(blob, outputFileName);
  return blob;
}

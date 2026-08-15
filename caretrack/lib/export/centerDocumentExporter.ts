import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { saveAs } from "file-saver";
import { CenterSettings, Child, StaffProfile, ConsumableItem } from "@/types";
import { DEFAULT_CENTER_SETTINGS } from "@/lib/firebase/settings";

export interface CenterDossierData {
  settings?: CenterSettings | null;
  children?: Child[];
  staff?: StaffProfile[];
  stock?: ConsumableItem[];
  generatedBy?: string;
}

/**
 * Builds an official, publication-grade HTML printable dossier
 * for Jerusalem Children's Home Foundation.
 */
export function buildCenterDossierHTML(data: CenterDossierData): string {
  const center = data.settings || DEFAULT_CENTER_SETTINGS;
  const children = data.children || [];
  const staff = data.staff || [];
  const stock = data.stock || [];
  const timestamp = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${center.centerName} — Official Center Dossier</title>
  <style>
    @page { size: A4; margin: 15mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1f2937;
      line-height: 1.5;
      margin: 0;
      padding: 20px;
      background: #ffffff;
      font-size: 12px;
    }
    .header-table {
      width: 100%;
      border-bottom: 3px solid #1e3a8a;
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .center-title {
      font-size: 20px;
      font-weight: 800;
      color: #1e3a8a;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 4px 0;
    }
    .center-subtitle {
      font-size: 11px;
      color: #4b5563;
      margin: 2px 0;
    }
    .badge {
      display: inline-block;
      padding: 3px 8px;
      background-color: #dbeafe;
      color: #1e40af;
      font-size: 10px;
      font-weight: 700;
      border-radius: 4px;
      text-transform: uppercase;
    }
    .section-title {
      font-size: 14px;
      font-weight: 700;
      color: #1e3a8a;
      border-bottom: 1.5px solid #e5e7eb;
      padding-bottom: 4px;
      margin-top: 24px;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .meta-box {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 16px;
    }
    .grid-2 {
      display: flex;
      gap: 16px;
    }
    .grid-col {
      flex: 1;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
      font-size: 11px;
    }
    table.data-table th {
      background-color: #1e3a8a;
      color: #ffffff;
      font-weight: 700;
      text-align: left;
      padding: 6px 8px;
      border: 1px solid #1e3a8a;
    }
    table.data-table td {
      padding: 6px 8px;
      border: 1px solid #e5e7eb;
      vertical-align: top;
    }
    table.data-table tr:nth-child(even) {
      background-color: #f9fafb;
    }
    .highlight-box {
      background-color: #eff6ff;
      border-left: 4px solid #2563eb;
      padding: 10px 14px;
      margin: 12px 0;
      border-radius: 0 6px 6px 0;
    }
    .footer-note {
      margin-top: 30px;
      padding-top: 12px;
      border-top: 1px solid #e5e7eb;
      font-size: 10px;
      color: #6b7280;
      display: flex;
      justify-content: space-between;
    }
    .signature-grid {
      display: flex;
      justify-content: space-between;
      margin-top: 36px;
      padding-top: 12px;
    }
    .sig-line {
      width: 200px;
      border-top: 1px solid #4b5563;
      text-align: center;
      padding-top: 4px;
      font-size: 10px;
      color: #374151;
    }
  </style>
</head>
<body>
  <!-- Official Header -->
  <table class="header-table">
    <tr>
      <td style="vertical-align: middle;">
        <h1 class="center-title">${center.centerName}</h1>
        <p class="center-subtitle"><strong>Physical Location:</strong> ${center.centerAddress}</p>
        <p class="center-subtitle">
          <strong>Phone:</strong> ${center.centerPhone} &nbsp;|&nbsp;
          <strong>Email:</strong> ${center.centerEmail} &nbsp;|&nbsp;
          <strong>Website:</strong> <a href="${center.website || 'https://jerusalem.or.tz'}" style="color: #2563eb;">${center.website || 'https://jerusalem.or.tz'}</a>
        </p>
      </td>
      <td style="text-align: right; vertical-align: middle; width: 160px;">
        <span class="badge">Official Compliance Record</span>
        <p style="font-size: 10px; color: #6b7280; margin-top: 6px;">Date: ${timestamp}</p>
      </td>
    </tr>
  </table>

  <!-- Center Mission, Vision & Executive Statement -->
  <div class="highlight-box">
    <p style="margin: 0 0 6px 0;"><strong>Founder:</strong> ${center.founder || 'Madam Upendo Nelson Ngoda'}</p>
    <p style="margin: 0 0 6px 0;"><strong>Vision:</strong> &ldquo;${center.vision || 'To be home where children living in difficult situations get a chance of starting the new life from early childhood.'}&rdquo;</p>
    <p style="margin: 0 0 6px 0;"><strong>Mission:</strong> &ldquo;${center.mission || 'To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.'}&rdquo;</p>
    <p style="margin: 0; font-size: 11px; color: #4b5563;"><strong>Core Welfare Services:</strong> Child Care &bull; Emotional &amp; Psychological Care &bull; Healthcare &bull; Education (Sunray School) &bull; Community Reintegration</p>
  </div>

  <!-- Executive Leadership & Key Staff -->
  <div class="section-title">1. Executive Governance &amp; Key Leadership</div>
  <table class="data-table">
    <thead>
      <tr>
        <th>Name</th>
        <th>Position / Role</th>
        <th>Duty Station</th>
        <th>Contact &amp; Email</th>
        <th>Contract ID</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Madam Upendo Nelson Ngoda</strong></td>
        <td>Founder &amp; Executive Director</td>
        <td>Executive Office - Kibada</td>
        <td>jjcjerusalem@gmail.com / +255 754 711 218</td>
        <td>JCH-FND-001</td>
      </tr>
      <tr>
        <td><strong>Emmanuel</strong></td>
        <td>Operations &amp; Center Manager</td>
        <td>Main Administration - Block 15</td>
        <td>emmanuel@jerusalem.or.tz</td>
        <td>JCH-MGR-001</td>
      </tr>
      <tr>
        <td><strong>Julieth</strong></td>
        <td>Programs &amp; Child Welfare Manager</td>
        <td>Programs Desk</td>
        <td>julieth@jerusalem.or.tz</td>
        <td>JCH-MGR-002</td>
      </tr>
      <tr>
        <td><strong>Anitha</strong></td>
        <td>Finance &amp; Administration Manager</td>
        <td>Finance &amp; Audit Desk</td>
        <td>anitha@jerusalem.or.tz</td>
        <td>JCH-MGR-003</td>
      </tr>
      <tr>
        <td><strong>David Mwijay</strong></td>
        <td>Senior Social Worker &amp; Child Protection Lead</td>
        <td>Social Welfare Unit</td>
        <td>mwijaydavie@gmail.com / +255 754 890 123</td>
        <td>JCH-SW-2024-001</td>
      </tr>
      ${staff.filter(s => !['Madam Upendo Nelson Ngoda', 'David Mwijay'].includes(s.name)).map(s => `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td>${s.position}</td>
          <td>${s.dutyStation || 'Main Center - Kibada'}</td>
          <td>${s.email ? `${s.email} / ` : ''}${s.phone}</td>
          <td>${s.contractId || '—'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- Children Registry -->
  <div class="section-title">2. Resident Children &amp; Beneficiaries Registry (${children.length} Records)</div>
  <table class="data-table">
    <thead>
      <tr>
        <th style="width: 25px;">#</th>
        <th>Full Name</th>
        <th>Gender</th>
        <th>Date of Birth / Age</th>
        <th>Admission Date</th>
        <th>Education / Level</th>
        <th>Birth Place &amp; Family Background</th>
      </tr>
    </thead>
    <tbody>
      ${children.map((c, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${c.name}</strong></td>
          <td style="text-transform: capitalize;">${c.gender}</td>
          <td>${c.dob || c.dateOfBirth || '—'}</td>
          <td>${c.admissionDate}</td>
          <td>${c.educationLevel || 'Nursery'}</td>
          <td>
            ${c.birthPlace ? `<em>${c.birthPlace}</em><br/>` : ''}
            ${c.familyBackground ? c.familyBackground.slice(0, 140) + '...' : 'Admitted under statutory child protection.'}
          </td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <!-- Consumables Pantry & Logistics -->
  ${stock.length > 0 ? `
    <div class="section-title">3. Consumables Pantry &amp; Nutrition Stock Summary</div>
    <table class="data-table">
      <thead>
        <tr>
          <th>Item Description</th>
          <th>Swahili Name</th>
          <th>Category</th>
          <th>Current Quantity</th>
          <th>Min Threshold</th>
          <th>Storage Location</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${stock.map(item => `
          <tr>
            <td><strong>${item.name}</strong></td>
            <td>${item.swahiliName || '—'}</td>
            <td style="text-transform: capitalize;">${item.category.replace('_', ' ')}</td>
            <td><strong>${item.quantity} ${item.unit}</strong></td>
            <td>${item.minThreshold} ${item.unit}</td>
            <td>${item.location || 'Main Pantry'}</td>
            <td>
              <span style="color: ${item.status === 'low_stock' ? '#dc2626' : '#16a34a'}; font-weight: bold;">
                ${item.status === 'low_stock' ? '⚠️ LOW STOCK' : '✓ In Stock'}
              </span>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  ` : ''}

  <!-- Annual Events & Community Engagement -->
  <div class="section-title">4. Annual Events &amp; Community Engagement</div>
  <div class="meta-box">
    <p style="margin: 0 0 6px 0;"><strong>Jerusalem Marathon Season 5 (July 18, 2026):</strong> Flagship annual community fundraiser supporting nutritional welfare and safe housing expansion in Kigamboni.</p>
    <p style="margin: 0 0 6px 0;"><strong>Sunray School Partnership:</strong> Direct educational enrollment securing early childhood learning (PP1 - Grade 7) for all resident children.</p>
    <p style="margin: 0;"><strong>Community Visitors &amp; Kids Distribution Days:</strong> Bi-monthly open community bonding, foster family integration, and essential supplies distribution.</p>
  </div>

  <!-- Signatures & Verification -->
  <div class="signature-grid">
    <div class="sig-line">
      <strong>Madam Upendo Nelson Ngoda</strong><br/>
      Founder &amp; Executive Director<br/>
      Jerusalem Children's Home Foundation
    </div>
    <div class="sig-line">
      <strong>David Mwijay</strong><br/>
      Senior Social Worker / Case Lead<br/>
      mwijaydavie@gmail.com
    </div>
    <div class="sig-line">
      <strong>Official Seal &amp; Date</strong><br/>
      ${timestamp}
    </div>
  </div>

  <div class="footer-note">
    <span>Jerusalem Children's Home Foundation &bull; Kigamboni Kibada, Dar es Salaam</span>
    <span>Generated by CareTrack Management System</span>
  </div>
</body>
</html>
`;
}

/**
 * Exports official Center Dossier as a clean Printable Document (HTML/PDF).
 */
export async function downloadCenterDossier(
  data: CenterDossierData,
  fileName: string = "Jerusalem_Childrens_Home_Official_Dossier"
): Promise<void> {
  const htmlContent = buildCenterDossierHTML(data);
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  saveAs(blob, `${fileName}.html`);
}

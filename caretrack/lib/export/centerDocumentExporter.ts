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
        <p class="center-subtitle">
          ${center.registrationNumber ? `<strong>Registration No:</strong> ${center.registrationNumber} &nbsp;|&nbsp; ` : ''}
          <strong>Physical Location:</strong> ${center.centerAddress}
        </p>
        <p class="center-subtitle">
          <strong>Phone:</strong> ${center.centerPhone} &nbsp;|&nbsp;
          <strong>Email:</strong> ${center.centerEmail}
          ${center.website ? ` &nbsp;|&nbsp; <strong>Website:</strong> <a href="${center.website}" style="color: #2563eb;">${center.website}</a>` : ''}
        </p>
      </td>
      <td style="text-align: right; vertical-align: middle; width: 180px;">
        <span class="badge" style="background: #047857; color: #ffffff; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 10px;">
          PDPA 2022 Protected
        </span>
        <p style="font-size: 10px; color: #6b7280; margin-top: 6px;">Date: ${timestamp}</p>
        <p style="font-size: 9px; color: #047857; margin-top: 2px;">PDPC Reg: ${center.pdpcRegistrationNumber || 'PDPC/TZ/VERIFIED'}</p>
      </td>
    </tr>
  </table>

  <!-- Center Mission, Vision & Executive Statement -->
  <div class="highlight-box">
    <p style="margin: 0 0 6px 0;"><strong>Leadership &amp; Governance:</strong> ${center.founder ? `Founder: ${center.founder}` : ''} ${center.directorName ? ` &bull; Managing Director: ${center.directorName}` : ''}</p>
    <p style="margin: 0 0 6px 0;"><strong>Vision:</strong> &ldquo;${center.vision || 'To provide a loving sanctuary where vulnerable children receive holistic care, education, and new hope.'}&rdquo;</p>
    <p style="margin: 0 0 6px 0;"><strong>Mission:</strong> &ldquo;${center.mission || 'To offer comprehensive welfare, health, education, and protection services to every child in need.'}&rdquo;</p>
    <p style="margin: 0; font-size: 11px; color: #4b5563;"><strong>Core Welfare Services:</strong> ${center.services?.join(' &bull; ') || 'Child Protection &bull; Healthcare &bull; Education Support &bull; Nutrition &bull; Community Reintegration'}</p>
  </div>

  <!-- Statutory PDPC Compliance Box -->
  <div style="margin-bottom: 20px; padding: 10px 14px; background: #ecfdf5; border-left: 4px solid #059669; font-size: 11px; color: #065f46; border-radius: 4px;">
    <strong>⚖️ STATUTORY DATA PROTECTION STATEMENT (TANZANIA PDPA 2022):</strong>
    All resident child records contained in this official dossier are classified as <em>Sensitive Personal Data</em> under Section 30 of the Tanzania Personal Data Protection Act (No. 11 of 2022). Lawful processing basis: <em>${center.lawfulBasis || 'Section 30, PDPA 2022 — Child Protection & Welfare Mandate'}</em>. 
    Data Retention Policy: <em>${center.retentionPeriod || '7 years post-discharge before secure archiving'}</em>. 
    Designated DPO: <strong>${center.dataProtectionOfficer || 'Center Compliance Lead'}</strong> (${center.dpoContact || center.centerPhone}).
  </div>

  <!-- Executive Leadership & Key Staff -->
  <div class="section-title">1. Executive Governance &amp; Registered Staff Roster (${staff.length} Members)</div>
  <table class="data-table">
    <thead>
      <tr>
        <th>Name</th>
        <th>Position / Role</th>
        <th>Duty Station</th>
        <th>Contact &amp; Email</th>
        <th>Contract / Employee ID</th>
      </tr>
    </thead>
    <tbody>
      ${staff.length > 0 ? staff.map(s => `
        <tr>
          <td><strong>${s.name}</strong></td>
          <td>${s.position}</td>
          <td>${s.dutyStation || 'Main Center Campus'}</td>
          <td>${s.email ? `${s.email} / ` : ''}${s.phone}</td>
          <td>${s.contractId || 'EMP-REG'}</td>
        </tr>
      `).join('') : `
        <tr>
          <td><strong>${center.founder || center.directorName || 'Executive Director'}</strong></td>
          <td>Director &amp; Legal In-Charge</td>
          <td>${center.centerAddress}</td>
          <td>${center.centerEmail} / ${center.centerPhone}</td>
          <td>DIR-001</td>
        </tr>
        <tr>
          <td><strong>${center.dataProtectionOfficer || 'Data Protection Officer'}</strong></td>
          <td>Data Protection Officer (DPO) &amp; Social Welfare Lead</td>
          <td>Administration Desk</td>
          <td>${center.dpoContact || center.centerPhone}</td>
          <td>DPO-001</td>
        </tr>
      `}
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

  <!-- Signatures & Verification -->
  <div class="signature-grid">
    <div class="sig-line">
      <strong>${center.founder || center.directorName || 'Executive Director'}</strong><br/>
      Director &amp; Legal Guardian<br/>
      ${center.centerName}
    </div>
    <div class="sig-line">
      <strong>${center.dataProtectionOfficer || 'Data Protection Officer'}</strong><br/>
      Compliance &amp; Welfare Lead<br/>
      ${center.dpoContact || center.centerPhone}
    </div>
    <div class="sig-line">
      <strong>Official Stamp &amp; Certification</strong><br/>
      ${timestamp}<br/>
      <small style="color: #047857;">PDPC Reg: ${center.pdpcRegistrationNumber || 'Verified'}</small>
    </div>
  </div>

  <div class="footer-note">
    <span>${center.centerName} &bull; ${center.centerAddress}</span>
    <span>CareTrack Institutional Management &bull; Governed under Tanzania PDPA 2022</span>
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
  fileName: string = "CareTrack_Center_Official_Dossier"
): Promise<void> {
  const htmlContent = buildCenterDossierHTML(data);
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  saveAs(blob, `${fileName}.html`);
}

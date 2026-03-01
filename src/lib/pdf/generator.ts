/**
 * Resume PDF Generator
 * Converts structured resume JSON into a professional PDF document.
 * Uses jsPDF for client-side generation or server-side rendering.
 */

import type { StructuredResume } from "@/types/resume";

// PDF generation configuration
const PDF_CONFIG = {
  pageWidth: 595.28, // A4 in points
  pageHeight: 841.89,
  margin: { top: 50, right: 50, bottom: 50, left: 50 },
  fonts: {
    heading: { size: 22, color: "#1A1A2E" },
    subheading: { size: 14, color: "#1A1A2E" },
    sectionTitle: { size: 12, color: "#4F7CFF" },
    body: { size: 10, color: "#334155" },
    small: { size: 9, color: "#64748B" },
  },
  lineHeight: 1.4,
  sectionGap: 16,
};

/**
 * Generate resume HTML suitable for PDF conversion via Puppeteer or wkhtmltopdf.
 * This approach gives maximum styling control.
 */
export function generateResumeHTML(resume: StructuredResume): string {
  const { contact, summary, experience, education, skills, certifications, projects } = resume;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  
  * { margin: 0; padding: 0; box-sizing: border-box; }
  
  body {
    font-family: 'Inter', -apple-system, sans-serif;
    color: #1e293b;
    font-size: 10pt;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .page {
    width: 210mm;
    min-height: 297mm;
    padding: 18mm 20mm;
    background: white;
  }

  /* Header */
  .header { margin-bottom: 16pt; border-bottom: 2pt solid #4F7CFF; padding-bottom: 12pt; }
  .name { font-size: 22pt; font-weight: 700; color: #0f172a; letter-spacing: -0.5pt; }
  .contact-row { display: flex; flex-wrap: wrap; gap: 12pt; margin-top: 6pt; color: #475569; font-size: 9pt; }
  .contact-item { display: flex; align-items: center; gap: 4pt; }

  /* Section */
  .section { margin-bottom: 14pt; }
  .section-title {
    font-size: 11pt;
    font-weight: 700;
    color: #4F7CFF;
    text-transform: uppercase;
    letter-spacing: 1pt;
    margin-bottom: 8pt;
    padding-bottom: 3pt;
    border-bottom: 0.5pt solid #e2e8f0;
  }

  /* Summary */
  .summary { color: #334155; font-size: 10pt; line-height: 1.5; }

  /* Experience */
  .exp-entry { margin-bottom: 12pt; }
  .exp-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2pt; }
  .exp-title { font-size: 11pt; font-weight: 600; color: #0f172a; }
  .exp-dates { font-size: 9pt; color: #64748b; white-space: nowrap; }
  .exp-company { font-size: 10pt; color: #475569; margin-bottom: 4pt; }
  .exp-location { font-size: 9pt; color: #94a3b8; }
  .bullets { padding-left: 16pt; }
  .bullets li { margin-bottom: 3pt; color: #334155; font-size: 9.5pt; line-height: 1.45; }
  .bullets li::marker { color: #4F7CFF; }

  /* Education */
  .edu-entry { margin-bottom: 8pt; }
  .edu-degree { font-weight: 600; font-size: 10.5pt; color: #0f172a; }
  .edu-school { color: #475569; font-size: 10pt; }
  .edu-details { font-size: 9pt; color: #64748b; }

  /* Skills */
  .skills-grid { display: flex; flex-wrap: wrap; gap: 6pt; }
  .skill-tag {
    background: #f0f4ff;
    color: #3b5bdb;
    padding: 3pt 8pt;
    border-radius: 3pt;
    font-size: 9pt;
    font-weight: 500;
  }

  /* Certifications */
  .cert-list { list-style: none; }
  .cert-list li { margin-bottom: 4pt; font-size: 9.5pt; color: #334155; }
  .cert-list li::before { content: "✓ "; color: #4F7CFF; font-weight: 700; }

  /* Projects */
  .proj-entry { margin-bottom: 8pt; }
  .proj-name { font-weight: 600; font-size: 10pt; color: #0f172a; }
  .proj-desc { font-size: 9.5pt; color: #475569; margin: 2pt 0; }
  .proj-tech { font-size: 8.5pt; color: #64748b; font-style: italic; }

  @media print {
    .page { padding: 15mm 18mm; }
    body { -webkit-print-color-adjust: exact; }
  }
</style>
</head>
<body>
<div class="page">

  <!-- Header -->
  <div class="header">
    <div class="name">${escapeHtml(contact?.name || "Your Name")}</div>
    <div class="contact-row">
      ${contact?.email ? `<span class="contact-item">📧 ${escapeHtml(contact.email)}</span>` : ""}
      ${contact?.phone ? `<span class="contact-item">📱 ${escapeHtml(contact.phone)}</span>` : ""}
      ${contact?.location ? `<span class="contact-item">📍 ${escapeHtml(contact.location)}</span>` : ""}
      ${contact?.linkedin ? `<span class="contact-item">🔗 ${escapeHtml(contact.linkedin)}</span>` : ""}
      ${contact?.portfolio ? `<span class="contact-item">🌐 ${escapeHtml(contact.portfolio)}</span>` : ""}
    </div>
  </div>

  ${summary ? `
  <!-- Summary -->
  <div class="section">
    <div class="section-title">Professional Summary</div>
    <div class="summary">${escapeHtml(summary)}</div>
  </div>
  ` : ""}

  ${experience && experience.length > 0 ? `
  <!-- Experience -->
  <div class="section">
    <div class="section-title">Experience</div>
    ${experience.map((exp) => `
      <div class="exp-entry">
        <div class="exp-header">
          <span class="exp-title">${escapeHtml(exp.title || "")}</span>
          <span class="exp-dates">${formatDateRange(exp.startDate, exp.endDate)}</span>
        </div>
        <div class="exp-company">${escapeHtml(exp.company || "")}${exp.location ? ` · ${escapeHtml(exp.location)}` : ""}</div>
        ${exp.bullets && exp.bullets.length > 0 ? `
          <ul class="bullets">
            ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
          </ul>
        ` : ""}
      </div>
    `).join("")}
  </div>
  ` : ""}

  ${education && education.length > 0 ? `
  <!-- Education -->
  <div class="section">
    <div class="section-title">Education</div>
    ${education.map((edu) => `
      <div class="edu-entry">
        <div class="edu-degree">${escapeHtml(edu.degree || "")}${edu.field ? ` in ${escapeHtml(edu.field)}` : ""}</div>
        <div class="edu-school">${escapeHtml(edu.institution || "")}</div>
        <div class="edu-details">
          ${edu.startDate || edu.endDate ? formatDateRange(edu.startDate, edu.endDate) : ""}
          ${edu.gpa ? ` · GPA: ${escapeHtml(edu.gpa)}` : ""}
        </div>
      </div>
    `).join("")}
  </div>
  ` : ""}

  ${skills && skills.length > 0 ? `
  <!-- Skills -->
  <div class="section">
    <div class="section-title">Skills</div>
    <div class="skills-grid">
      ${skills.map((s) => `<span class="skill-tag">${escapeHtml(s)}</span>`).join("")}
    </div>
  </div>
  ` : ""}

  ${certifications && certifications.length > 0 ? `
  <!-- Certifications -->
  <div class="section">
    <div class="section-title">Certifications</div>
    <ul class="cert-list">
      ${certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
    </ul>
  </div>
  ` : ""}

  ${projects && projects.length > 0 ? `
  <!-- Projects -->
  <div class="section">
    <div class="section-title">Projects</div>
    ${projects.map((p) => `
      <div class="proj-entry">
        <div class="proj-name">${escapeHtml(p.name || "")}${p.url ? ` <span style="font-weight:400;font-size:8.5pt;color:#4F7CFF;">(${escapeHtml(p.url)})</span>` : ""}</div>
        ${p.description ? `<div class="proj-desc">${escapeHtml(p.description)}</div>` : ""}
        ${p.technologies && p.technologies.length > 0 ? `<div class="proj-tech">Tech: ${p.technologies.map(escapeHtml).join(", ")}</div>` : ""}
      </div>
    `).join("")}
  </div>
  ` : ""}

</div>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/\bon\w+\s*=/gi, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDateRange(start?: string, end?: string): string {
  const formatDate = (d: string) => {
    try {
      const date = new Date(d);
      return date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      });
    } catch {
      return d;
    }
  };

  if (start && end) return `${formatDate(start)} – ${formatDate(end)}`;
  if (start) return `${formatDate(start)} – Present`;
  if (end) return `Until ${formatDate(end)}`;
  return "";
}

/**
 * Server-side PDF generation using Puppeteer (for production).
 * Falls back to returning HTML if Puppeteer is not available.
 */
export async function generateResumePDF(
  resume: StructuredResume
): Promise<Buffer | null> {
  const html = generateResumeHTML(resume);

  try {
    // Dynamic import to avoid bundling Puppeteer in client
    const puppeteer = await import(/* webpackIgnore: true */ "puppeteer" as any);
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });

    await browser.close();
    return Buffer.from(pdf);
  } catch (error) {
    console.error("Puppeteer PDF generation failed:", error);
    // Return HTML as fallback (can be converted client-side)
    return Buffer.from(html);
  }
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { DisciplineCase } from "../types";
import { format } from "date-fns";

export const generateReportPDF = (cases: DisciplineCase[], title: string = "Laporan Disiplin") => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.text("SMK LAHAT", 105, 15, { align: "center" });
  doc.setFontSize(14);
  doc.text(title, 105, 25, { align: "center" });
  doc.setFontSize(10);
  doc.text(`Tarikh Dijana: ${format(new Date(), "dd/MM/yyyy HH:mm")}`, 200, 10, { align: "right" });

  // Table
  const tableData = cases.map((c, i) => [
    i + 1,
    c.studentName,
    c.studentClass,
    format(new Date(c.date), "dd/MM/yyyy"),
    c.offenseType,
    c.actionTaken
  ]);

  autoTable(doc, {
    startY: 35,
    head: [["No.", "Nama Murid", "Kelas", "Tarikh", "Jenis Kesalahan", "Tindakan"]],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185], textColor: 255 },
    styles: { fontSize: 9 }
  });

  doc.save(`${title.replace(/\s+/g, '_')}_${format(new Date(), "yyyyMMdd")}.pdf`);
};

export const generateLetterPDF = (caseData: DisciplineCase) => {
  const doc = new jsPDF();
  
  // Official Letterhead (KPM Style)
  try {
    // School Logo (Placeholder - User can replace with real logo URL)
    const logoUrl = "https://fileport.io/BetagvUA6D2T"; // Placeholder link for a school-like logo or similar
    doc.addImage(logoUrl, 'JPEG', 20, 10, 25, 25);
  } catch (e) {
    console.warn("Logo failed to load", e);
  }

  // School Details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("SMK LAHAT", 50, 16);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Jalan Lahat, 31500 Lahat, Perak Darul Ridzuan.", 50, 21);
  doc.text("Tel: 05-3211234 | Faks: 05-3211235", 50, 25);
  doc.text("Email: smklahat@edu.my", 50, 29);
  
  // Double line
  doc.setLineWidth(0.5);
  doc.line(20, 36, 190, 36);
  doc.setLineWidth(0.1);
  doc.line(20, 37.5, 190, 37.5);

  // Reference and Date
  doc.setFontSize(10);
  const today = format(new Date(), "dd MMMM yyyy");
  doc.text("Rujukan Kami : SMK/LHT/DISP/2026/(" + caseData.id.slice(0, 4).toUpperCase() + ")", 120, 48);
  doc.text("Tarikh           : " + today, 120, 53);

  // Recipient Details
  doc.setFont("helvetica", "normal");
  doc.text("Ibu Bapa / Penjaga,", 20, 65);
  doc.setFont("helvetica", "bold");
  doc.text(caseData.studentName.toUpperCase(), 20, 70);
  doc.setFont("helvetica", "normal");
  doc.text("Tuan/Puan,", 20, 85);

  // Subject
  doc.setFont("helvetica", "bold");
  doc.text("PEMBERITAHUAN TINDAKAN DISIPLIN MURID", 20, 95);
  doc.line(20, 96, 105, 96); // Underline subject
  doc.setFont("helvetica", "normal");

  // Content
  const bodyText = `Dengan hormatnya perkara di atas adalah dirujuk.\n\n` +
    `2. Dimaklumkan bahawa anak/tanggungan tuan/puan yang bernama ${caseData.studentName} ` +
    `dari kelas ${caseData.studentClass} telah dikesan melakukan kesalahan disiplin berikut:\n\n` +
    `   Jenis Kesalahan : ${caseData.offenseType}\n` +
    `   Tarikh Kejadian : ${format(new Date(caseData.date), "dd/MM/yyyy")}\n` +
    `   Tindakan Diambil: ${caseData.actionTaken}\n\n` +
    `3. Pihak sekolah memandang serius perkara ini dan berharap agar tuan/puan dapat memberikan kerjasama ` +
    `dalam memastikan murid berkenaan tidak mengulangi kesalahan tersebut di masa hadapan.\n\n` +
    `4. Kerjasama daripada pihak tuan/puan amat kami hargai demi kebaikan dan masa depan murid.\n\n` +
    `Sekian, terima kasih.\n\n\n` +
    `"BERKHIDMAT UNTUK NEGARA"\n\n\n` +
    `Saya yang menjalankan amanah,\n\n\n` +
    `........................................\n` +
    `Pengetua / Unit Disiplin\n` +
    `SMK LAHAT`;

  const splitText = doc.splitTextToSize(bodyText, 170);
  doc.text(splitText, 20, 105);

  doc.save(`Surat_Disiplin_${caseData.studentName.replace(/\s+/g, '_')}.pdf`);
};

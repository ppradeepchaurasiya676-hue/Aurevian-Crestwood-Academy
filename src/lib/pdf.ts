import { jsPDF } from 'jspdf';
import type { FeeStructureItem, PaymentRecord } from '../types/school';

export const SCHOOL_INFO = {
  nameEn: 'Aurevian Crestwood Academy',
  nameHi: 'ऑरेवियन क्रेस्टवुड एकेडमी',
  taglineEn: 'Where little minds bloom',
  taglineHi: 'जहाँ नन्हे मन खिलते हैं',
  address: 'Unknown Location',
  phoneDisplay: 'Unknown',
  phoneHref: '#',
  whatsapp: '',
  email: 'Unknown',
  portfolioUrl: 'https://ppw-devstudio-protfolio-seven.vercel.app/',
  rating: '4.9',
  reviewCount: 103,
  hoursEn: 'Monday – Saturday, 8:00 AM – 1:30 PM',
  hoursHi: 'सोमवार – शनिवार, सुबह 8:00 – दोपहर 1:30',
};

function drawPdfEmblem(doc: jsPDF, cx: number, cy: number, r: number): void {
  // White circular crest disc
  doc.setFillColor(255, 255, 255);
  doc.circle(cx, cy, r, 'F');
  // Subtle sky-blue crest ring
  doc.setDrawColor(14, 165, 233);
  doc.setLineWidth(0.5);
  doc.circle(cx, cy, r - 1.2, 'S');
  // Golden rising sun
  doc.setFillColor(245, 158, 11);
  doc.circle(cx, cy - r * 0.14, r * 0.3, 'F');
  // Open book pages
  doc.setFillColor(56, 189, 248);
  doc.roundedRect(cx - r * 0.5, cy + r * 0.02, r * 0.48, r * 0.42, 0.8, 0.8, 'F');
  doc.roundedRect(cx + r * 0.02, cy + r * 0.02, r * 0.48, r * 0.42, 0.8, 0.8, 'F');
  // Sprouting leaf center
  doc.setFillColor(22, 163, 74);
  doc.ellipse(cx - r * 0.15, cy + r * 0.16, r * 0.14, r * 0.08, 'F');
  doc.ellipse(cx + r * 0.15, cy + r * 0.16, r * 0.14, r * 0.08, 'F');
  doc.setDrawColor(22, 163, 74);
  doc.setLineWidth(0.7);
  doc.line(cx, cy + r * 0.44, cx, cy + r * 0.16);
}

export function downloadFeeReceiptPdf(payment: PaymentRecord): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Header band
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, 210, 38, 'F');
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 38, 210, 3, 'F');
  drawPdfEmblem(doc, 24, 19, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('AUREVIAN CRESTWOOD ACADEMY', 105, 16, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Unknown Location', 105, 24, { align: 'center' });
  doc.text(`Phone: ${SCHOOL_INFO.phoneDisplay}  |  Official Fee Receipt`, 105, 31, { align: 'center' });

  // Receipt Title
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('FEE PAYMENT RECEIPT', 105, 55, { align: 'center' });

  // Metadata Box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(20, 63, 170, 32, 3, 3, 'FD');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Receipt No:', 28, 74);
  doc.text('Order / Ref ID:', 28, 84);
  doc.text('Date & Time:', 115, 74);
  doc.text('Payment Mode:', 115, 84);

  doc.setFont('helvetica', 'normal');
  doc.text(payment.receiptNo, 56, 74);
  doc.text(payment.orderId, 56, 84);
  doc.text(new Date(payment.paidAt).toLocaleString('en-IN'), 145, 74);
  doc.text(`${payment.method} (${payment.status})`, 145, 84);

  // Student Details
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Student Details', 20, 110);
  doc.setDrawColor(203, 213, 225);
  doc.line(20, 113, 190, 113);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Name:', 24, 123);
  doc.text('Class:', 24, 132);
  doc.text('Parent Mobile:', 115, 123);
  doc.text('Student ID:', 115, 132);

  doc.setFont('helvetica', 'normal');
  doc.text(payment.studentName, 56, 123);
  doc.text(payment.className, 56, 132);
  doc.text(payment.parentPhone, 145, 123);
  doc.text(payment.studentId, 145, 132);

  // Fee Breakdown Table
  doc.setFillColor(224, 242, 254);
  doc.rect(20, 146, 170, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 26, 152.5);
  doc.text('Amount (INR)', 184, 152.5, { align: 'right' });

  doc.setDrawColor(226, 232, 240);
  doc.rect(20, 156, 170, 18);
  doc.setFont('helvetica', 'normal');
  doc.text(payment.feeType, 26, 167);
  doc.text(`Rs. ${payment.amount.toLocaleString('en-IN')}.00`, 184, 167, { align: 'right' });

  // Total Row
  doc.setFillColor(254, 243, 199);
  doc.rect(20, 174, 170, 12, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Total Paid', 26, 181.5);
  doc.text(`Rs. ${payment.amount.toLocaleString('en-IN')}.00`, 184, 181.5, { align: 'right' });

  // Status Stamp
  doc.setDrawColor(22, 163, 74);
  doc.setTextColor(22, 163, 74);
  doc.setLineWidth(0.7);
  doc.roundedRect(24, 200, 46, 14, 2, 2);
  doc.setFontSize(11);
  doc.text(payment.mode === 'Test' ? 'PAID (DEMO MODE)' : 'PAID & VERIFIED', 47, 209, { align: 'center' });

  // Footer
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('This is a computer-generated receipt issued by Aurevian Crestwood Academy.', 105, 232, { align: 'center' });
  doc.text('For any billing query, contact: Unknown (school hours: 8:00 AM - 1:30 PM).', 105, 238, { align: 'center' });

  doc.save(`${payment.receiptNo}_${payment.studentName.replace(/\s+/g, '_')}.pdf`);
}

export function downloadProspectusPdf(fees: FeeStructureItem[]): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Cover banner
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, 210, 56, 'F');
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 56, 210, 4, 'F');
  drawPdfEmblem(doc, 26, 28, 13);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('Aurevian Crestwood Academy', 105, 24, { align: 'center' });
  doc.setFontSize(13);
  doc.setFont('helvetica', 'normal');
  doc.text('Where Little Minds Bloom  |  Session 2026-27 Prospectus', 105, 34, { align: 'center' });
  doc.setFontSize(10);
  doc.text('Unknown Location  |  Phone: Unknown  |  Email: Unknown', 105, 44, { align: 'center' });

  // About
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Welcome to Aurevian Crestwood Academy', 20, 74);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const intro = doc.splitTextToSize(
    'Rated 4.9 stars by 103 families, Aurevian Crestwood Academy provides a warm, safe, CCTV-monitored campus from Playgroup (PG) to Class 10. Our trained educators nurture curiosity, spoken English, strong Hindi & Math foundations, science, computer literacy, art, music, yoga, and board readiness.',
    170,
  );
  doc.text(intro, 20, 82);

  // Programs
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Academic Wings (PG – Class 10)', 20, 110);

  const programs = [
    ['PG – UKG', '2 – 6 Years', '8:00 AM – 1:30 PM', 'Play-way, phonics, numbers, rhymes'],
    ['Class 1 – 5', '6 – 11 Years', '8:00 AM – 2:00 PM', 'English, Hindi, Math, EVS & Computer'],
    ['Class 6 – 8', '11 – 14 Years', '7:45 AM – 2:15 PM', 'Science, SST, Math, Languages & Labs'],
    ['Class 9 – 10', '14 – 16 Years', '7:45 AM – 2:30 PM', 'Board exam preparation & career guidance'],
  ];

  let y = 118;
  doc.setFillColor(224, 242, 254);
  doc.rect(20, y - 5, 170, 9, 'F');
  doc.setFontSize(9.5);
  doc.text('Wing', 24, y + 1);
  doc.text('Age Group', 54, y + 1);
  doc.text('Timings', 88, y + 1);
  doc.text('Core Focus', 128, y + 1);

  doc.setFont('helvetica', 'normal');
  programs.forEach((p) => {
    y += 10;
    doc.text(p[0], 24, y);
    doc.text(p[1], 54, y);
    doc.text(p[2], 88, y);
    doc.text(p[3], 128, y);
    doc.setDrawColor(226, 232, 240);
    doc.line(20, y + 3, 190, y + 3);
  });

  // Fee Structure (compact row spacing to fit all 14 classes neatly, overflowing to page 2 if needed)
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Annual & Monthly Fee Structure (INR)', 20, y);

  y += 8;
  doc.setFillColor(254, 243, 199);
  doc.rect(20, y - 4, 170, 8, 'F');
  doc.setFontSize(8.5);
  doc.text('Class', 24, y + 1);
  doc.text('Admission', 62, y + 1);
  doc.text('Tuition / mo', 94, y + 1);
  doc.text('Activity / yr', 130, y + 1);
  doc.text('Transport / mo', 162, y + 1);

  doc.setFont('helvetica', 'normal');
  fees.forEach((f) => {
    if (y > 265) {
      doc.addPage();
      y = 24;
    }
    y += 7.2;
    doc.text(f.className, 24, y);
    doc.text(`Rs. ${f.admissionFee}`, 62, y);
    doc.text(`Rs. ${f.tuitionMonthly}`, 94, y);
    doc.text(`Rs. ${f.activityAnnual}`, 130, y);
    doc.text(`Rs. ${f.transportMonthly}`, 162, y);
    doc.setDrawColor(226, 232, 240);
    doc.line(20, y + 2, 190, y + 2);
  });

  // Documents Checklist
  if (y > 220) {
    doc.addPage();
    y = 24;
  } else {
    y += 14;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('Documents Required for Admission', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const docsList = [
    '1. Student Birth Certificate (copy)',
    '2. Student Aadhaar Card (if available)',
    '3. 4 recent passport-size photographs of the student',
    '4. Parents Aadhaar Card & Address Proof (copies)',
    '5. Immunization / Vaccination card copy (for Pre-Primary)',
    '6. Transfer Certificate (TC) & last report card (for Classes 1–10)',
  ];
  docsList.forEach((line, idx) => {
    doc.text(line, 24, y + 8 + idx * 6.5);
  });

  // Footer
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(9);
  doc.text('Campus visits welcome Monday to Saturday, 9:00 AM – 12:30 PM. Phone: Unknown.', 105, 282, { align: 'center' });

  doc.save('Aurevian_Crestwood_Academy_Prospectus_2026-27.pdf');
}

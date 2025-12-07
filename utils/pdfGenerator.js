const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

function generateInvoicePDF(invoice, writeStream) {
  const doc = new PDFDocument({ margin: 50, size: "A4" });

  doc.pipe(writeStream);

  // ================================
  // COLORS
  // ================================
  const colors = {
    primary: "#0A2A66",
    white: "#FFFFFF",
    lightGrey: "#E8ECF2",
    rowLight: "#F7F8FA",
    textDark: "#000000",
    danger: "#D32F2F",
  };

  // ================================
  // PREMIUM BLUE HEADER
  // ================================
  const headerHeight = 120;

  doc.rect(0, 0, 600, headerHeight).fill(colors.primary);

  // Logo
  const logoPath = path.join(__dirname, "logo.png");
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 40, 25, { width: 70 });
  }

  // Company Name + Contact
  doc
    .fillColor(colors.white)
    .fontSize(20)
    .text("Ravi Travels & Tours (PVT) LTD", 130, 30);

  doc
    .fontSize(10)
    .text("No.15, Court Road, Homagama", 130, 60)
    .text("+94 71 289 3375 | 0112 197 333", 130, 74)
    .text("ravitravelsntours@outlook.com", 130, 88)
    .text("Reg. No: PV00338274", 130, 102);

  // Right aligned invoice
  const rightX = 380;

  doc
    .fontSize(10)
    .text(`Invoice No: ${invoice.invoiceNo}`, rightX, 78, {
      align: "right",
      width: 200,
    })
    .text(`Date: ${new Date(invoice.date).toLocaleDateString()}`, rightX, 96, {
      align: "right",
      width: 200,
    });

  // Move down
  doc.fillColor(colors.textDark);
  doc.y = headerHeight + 25;

  // ================================
  // BILL TO
  // ================================
  doc.fontSize(13).fillColor(colors.primary).text("Bill To:", 50);

  doc
    .fontSize(10)
    .fillColor(colors.textDark)
    .text(invoice.customerName, 50)
    .text(`Passport No: ${invoice.passportNo || "-"}`)
    .text(`Phone: ${invoice.phone || "-"}`)
    .text(
      `Service: ${invoice.service}${invoice.country ? " - " + invoice.country : ""}`
    );

  doc.moveDown(1.4);

  // ================================
  // TABLE HEADER
  // ================================
  const tableTop = doc.y + 10;

  doc.fillColor(colors.lightGrey).rect(50, tableTop, 500, 26).fill();

  doc
    .fillColor(colors.primary)
    .fontSize(11)
    .text("Description", 60, tableTop + 7)
    .text("Price", 300, tableTop + 7, { width: 80, align: "right" })
    .text("Discount", 380, tableTop + 7, { width: 80, align: "right" })
    .text("Total", 460, tableTop + 7, { width: 80, align: "right" });

  doc.fillColor(colors.textDark);

  // ================================
  // TABLE ROWS
  // ================================
  let y = tableTop + 30;

  invoice.items.forEach((item, i) => {
    const rowH = 22;

    if (i % 2 === 0) {
      doc.fillColor(colors.rowLight).rect(50, y - 3, 500, rowH).fill();
    }

    doc
      .fillColor(colors.textDark)
      .fontSize(10)
      .text(item.description, 60, y)
      .text(item.price.toFixed(2), 300, y, { width: 80, align: "right" })
      .text(item.discount.toFixed(2), 380, y, { width: 80, align: "right" })
      .text(item.total.toFixed(2), 460, y, { width: 80, align: "right" });

    y += rowH;
  });

  // ================================
  // FINAL AMOUNT + ADVANCE + BALANCE
  // ================================
  doc.moveTo(50, y + 5).lineTo(550, y + 5).stroke();

  const totalsY = y + 20;

  // Final Amount
  doc
    .fontSize(11)
    .fillColor(colors.primary)
    .text("Final Amount:", 350, totalsY, { width: 100, align: "right" })
    .text(invoice.finalAmount.toFixed(2), 450, totalsY, {
      width: 100,
      align: "right",
    });

  // Advance amount
  doc
    .fontSize(11)
    .fillColor(colors.primary)
    .text("Advance Paid:", 350, totalsY + 18, {
      width: 100,
      align: "right",
    })
    .text((invoice.advanceAmount || 0).toFixed(2), 450, totalsY + 18, {
      width: 100,
      align: "right",
    });

  // Balance amount (red + bold)
  doc
    .fontSize(12)
    .fillColor(colors.danger)
    .text("Balance:", 350, totalsY + 36, {
      width: 100,
      align: "right",
    })
    .text((invoice.balanceAmount || 0).toFixed(2), 450, totalsY + 36, {
      width: 100,
      align: "right",
    });

  doc.fillColor(colors.textDark);

  // ================================
  // PAYMENT STATUS
  // ================================
  doc.moveDown(2);
  doc
    .fontSize(11)
    .fillColor(colors.textDark)
    .text(`Payment Status: ${invoice.paymentStatus}`, 50);

  // ================================
  // NOTES / ADDITIONAL INFO
  // ================================
  doc.moveDown(2);
  doc.fontSize(12).fillColor(colors.primary).text("Additional Information:", 50);

  doc
    .fontSize(9)
    .fillColor(colors.textDark)
    .list(
      [
        "Please make sure to start your process at least 07 working days before your expected flight date.",
        "Above payment is non-refundable, because after payment we immediately begin visa processing and ticket booking.",
        "For Freelance / Resident visas: If there is a fine amount, the applicant must pay that amount.",
      ],
      60
    );

  // ================================
  // PREMIUM FOOTER BAR
  // ================================
  const footerHeight = 40;
  const footerY = doc.page.height - 80;

  const gradient = doc.linearGradient(0, footerY, doc.page.width, footerY);
  gradient.stop(0, "#06398C").stop(1, "#0A4ECF");

  doc.rect(0, footerY, doc.page.width, footerHeight).fill(gradient);

  doc.fillColor("white").fontSize(12).text(
    "Ticket | Visa | Hotel Bookings | Tour Plans | Events | Activities",
    0,
    footerY + 12,
    { width: doc.page.width, align: "center" }
  );

  doc.end();
}

module.exports = generateInvoicePDF;

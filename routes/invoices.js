const express = require("express");
const router = express.Router();
const Invoice = require("../models/Invoice");
const generateInvoicePDF = require("../utils/pdfGenerator");

// Create invoice
router.post("/", async (req, res) => {
  try {
    const data = req.body;

    // convert items and calculate totals
    const items = (data.items || []).map((it) => {
      const price = Number(it.price || 0);
      const discount = Number(it.discount || 0);
      const total = price - discount;
      return {
        description: it.description || data.service,
        price,
        discount,
        total,
      };
    });

    const finalAmount = items.reduce((sum, it) => sum + it.total, 0);

    // Advance & balance
    const advanceAmount = Number(data.advanceAmount || 0);
    const balanceAmount = finalAmount - advanceAmount;

    // Payment status logic
    let paymentStatus = "PENDING";
    if (advanceAmount >= finalAmount) paymentStatus = "PAID";
    else if (advanceAmount > 0) paymentStatus = "PARTIAL";

    // unique invoice number (INV-YYYYMMDD-XXXX)
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const invoiceNo = `INV-${datePart}-${randomPart}`;

    const invoice = new Invoice({
      invoiceNo,
      date: data.date || new Date(),
      customerName: data.customerName,
      passportNo: data.passportNo,
      phone: data.phone,
      service: data.service,
      country: data.country,

      items,
      finalAmount,
      advanceAmount,
      balanceAmount,
      paymentStatus,
      notes: data.notes || "",
    });

    await invoice.save();

    res.status(201).json({ success: true, invoice });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get invoices
router.get("/", async (req, res) => {
  try {
    const q = req.query.q || "";
    const filter = q
      ? {
          $or: [
            { invoiceNo: new RegExp(q, "i") },
            { customerName: new RegExp(q, "i") },
            { phone: new RegExp(q, "i") },
          ],
        }
      : {};

    const invoices = await Invoice.find(filter)
      .sort({ createdAt: -1 })
      .limit(500);

    res.json({ success: true, invoices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single invoice
router.get("/:id", async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice)
      return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, invoice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PDF
router.get("/:id/pdf", async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice)
      return res.status(404).json({ success: false, message: "Not found" });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${invoice.invoiceNo}.pdf`
    );

    generateInvoicePDF(invoice, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update payment status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: status },
      { new: true }
    );
    res.json({ success: true, invoice });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

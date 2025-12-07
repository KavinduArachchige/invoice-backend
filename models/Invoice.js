const mongoose = require("mongoose");

const InvoiceSchema = new mongoose.Schema({
  invoiceNo: { type: String, required: true, unique: true },
  date: { type: Date, default: Date.now },
  customerName: { type: String, required: true },
  passportNo: { type: String },
  phone: { type: String },
  service: { type: String, required: true },
  country: { type: String },

  items: [
    {
      description: String,
      price: Number,
      discount: { type: Number, default: 0 },
      total: Number
    }
  ],

  finalAmount: { type: Number, required: true },

  // ➕ Add these
  advanceAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, default: 0 },

  paymentStatus: { 
    type: String, 
    enum: ["PAID", "PARTIAL", "PENDING"], 
    default: "PENDING" 
  },

  notes: { type: String }

}, { timestamps: true });

module.exports = mongoose.model("Invoice", InvoiceSchema);

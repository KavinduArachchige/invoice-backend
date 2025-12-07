require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const invoicesRoute = require("./routes/invoices");

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ravi_invoices";

connectDB(MONGO_URI);

// routes
app.use("/api/invoices", invoicesRoute);

// health
app.get("/", (req, res) => res.send("Ravi Travels Invoice API"));

// start
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

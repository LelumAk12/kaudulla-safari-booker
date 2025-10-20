const express = require("express");
const connectDB = require("./config/db");
require("dotenv").config();

connectDB();
const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.raw({ type: "application/json", limit: "10mb" })); // for Stripe webhook

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api", require("./routes/paymentRoutes"));
app.use("/api", require("./routes/validateRoutes"));
app.use("/api/jeeps", require("./routes/jeepRoutes"));
app.use("/api/guides", require("./routes/guideRoutes"));
app.use("/api", require("./routes/ratingRoutes"));

// Stripe routes
app.use("/api/stripe", require("./routes/stripeRoutes"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },
    timeSlot: { type: String, enum: ["AM", "PM"], required: true },
    visitors: [
      {
        type: {
          type: String,
          enum: [
            "local_adult",
            "local_child",
            "foreign_adult",
            "foreign_child",
          ],
          required: true,
        },
        count: { type: Number, required: true, min: 1 },
      },
    ],
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ["confirmed", "paid", "cancelled"],
      default: "confirmed",
    },
    paidAt: { type: Date, default: null },
    jeepBooked: { type: mongoose.Schema.Types.ObjectId, ref: "Jeep" },
    guideBooked: { type: mongoose.Schema.Types.ObjectId, ref: "Guide" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);

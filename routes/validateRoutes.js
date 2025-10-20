const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");

router.get("/validate/:bookingId", async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId)
      .populate("user", "name")
      .populate("jeepBooked", "vehicleNumber");

    if (!booking) {
      return res
        .status(404)
        .json({ valid: false, message: "Booking not found" });
    }

    const today = new Date();
    const bookingDate = new Date(booking.date);
    const isToday = bookingDate.toDateString() === today.toDateString();

    if (booking.status !== "paid" || !isToday) {
      return res.status(403).json({
        valid: false,
        message: "Ticket not valid for today or not paid",
        booking,
      });
    }

    res.json({
      valid: true,
      message: "Entry granted",
      booking: {
        id: booking._id,
        visitor: booking.user.name,
        date: booking.date.toISOString().split("T")[0],
        timeSlot: booking.timeSlot,
        vehicle: booking.jeepBooked?.vehicleNumber || "Walk-in",
        totalPrice: booking.totalPrice,
      },
    });
  } catch (err) {
    console.error("Validation error:", err.message);
    res.status(500).json({ valid: false, message: "System error" });
  }
});

module.exports = router;

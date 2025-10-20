const Booking = require("../models/Booking");

exports.processPayment = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({ _id: bookingId, user: userId });
    if (!booking) return res.status(404).json({ msg: "Booking not found" });
    if (booking.status === "paid")
      return res.status(400).json({ msg: "Already paid" });

    booking.status = "paid";
    booking.paidAt = new Date();
    await booking.save();

    res.json({
      msg: "Payment successful!",
      bookingId,
      status: "paid",
      paidAt: booking.paidAt,
    });
  } catch (err) {
    console.error("Payment error:", err.message);
    res.status(500).json({ msg: "Payment failed" });
  }
};

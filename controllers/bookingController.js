const Booking = require("../models/Booking");
const Jeep = require("../models/Jeep");
const Guide = require("../models/Guide");
const qrcode = require("qrcode");

const PRICING = {
  local_adult: 300,
  local_child: 150,
  foreign_adult: 4000,
  foreign_child: 2000,
};

exports.createBooking = async (req, res) => {
  try {
    const { date, timeSlot, visitors, jeepId, guideId } = req.body;
    const userId = req.user.id;

    if (
      !date ||
      !timeSlot ||
      !visitors ||
      !Array.isArray(visitors) ||
      visitors.length === 0
    ) {
      return res.status(400).json({ msg: "Invalid input" });
    }

    let basePrice = 0;
    for (const v of visitors) {
      if (!PRICING[v.type] || v.count <= 0)
        return res.status(400).json({ msg: "Invalid visitor data" });
      basePrice += PRICING[v.type] * v.count;
    }

    let jeepPrice = 0;
    if (jeepId) {
      const jeep = await Jeep.findById(jeepId);
      if (!jeep || !jeep.isAvailable)
        return res.status(400).json({ msg: "Jeep not available" });
      jeepPrice = jeep.pricePerSlot;
    }

    let guidePrice = 0;
    if (guideId) {
      const guide = await Guide.findById(guideId);
      if (!guide || !guide.isAvailable)
        return res.status(400).json({ msg: "Guide not available" });
      guidePrice = guide.hourlyRate * 4;
    }

    const booking = new Booking({
      user: userId,
      date: new Date(date),
      timeSlot,
      visitors,
      totalPrice: basePrice + jeepPrice + guidePrice,
      status: "confirmed",
      jeepBooked: jeepId || undefined,
      guideBooked: guideId || undefined,
    });

    await booking.save();
    await booking.populate("user", "name email");
    if (jeepId) await booking.populate("jeepBooked", "vehicleNumber");
    if (guideId) await booking.populate("guideBooked", "languages");

    const qrData = JSON.stringify({
      bookingId: booking._id.toString(),
      date: booking.date.toISOString().split("T")[0],
      valid: true,
    });
    const qrCode = await qrcode.toDataURL(qrData);

    res.status(201).json({
      msg: "Booking confirmed!",
      booking: {
        id: booking._id,
        user: booking.user,
        date: booking.date.toISOString().split("T")[0],
        timeSlot: booking.timeSlot,
        visitors: booking.visitors,
        totalPrice: booking.totalPrice,
        status: booking.status,
      },
      qrCode,
    });
  } catch (err) {
    console.error("Booking error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
};

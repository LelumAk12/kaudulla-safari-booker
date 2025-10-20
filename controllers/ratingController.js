// controllers/ratingController.js
const Jeep = require("../models/Jeep");
const Guide = require("../models/Guide");
const Booking = require("../models/Booking");

const calculateAverage = (ratings) => {
  if (ratings.length === 0) return 5.0;
  const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
  return parseFloat((sum / ratings.length).toFixed(1));
};

exports.rateJeep = async (req, res) => {
  try {
    const { jeepId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    // Verify user has a PAID booking with this jeep
    const bookingExists = await Booking.exists({
      user: userId,
      jeepBooked: jeepId,
      status: "paid",
    });
    if (!bookingExists) {
      return res
        .status(403)
        .json({ msg: "You can only rate jeeps you’ve booked" });
    }

    const jeep = await Jeep.findById(jeepId);
    if (!jeep) return res.status(404).json({ msg: "Jeep not found" });

    // Check if already rated
    const existingRating = jeep.ratings.find(
      (r) => r.user.toString() === userId
    );
    if (existingRating) {
      existingRating.rating = rating;
      existingRating.comment = comment || existingRating.comment;
      existingRating.createdAt = new Date();
    } else {
      jeep.ratings.push({ user: userId, rating, comment });
    }

    jeep.averageRating = calculateAverage(jeep.ratings);
    await jeep.save();

    res.json({
      msg: "Jeep rated successfully",
      averageRating: jeep.averageRating,
    });
  } catch (err) {
    console.error("Rate jeep error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.rateGuide = async (req, res) => {
  try {
    const { guideId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    const bookingExists = await Booking.exists({
      user: userId,
      guideBooked: guideId,
      status: "paid",
    });
    if (!bookingExists) {
      return res
        .status(403)
        .json({ msg: "You can only rate guides you’ve booked" });
    }

    const guide = await Guide.findById(guideId);
    if (!guide) return res.status(404).json({ msg: "Guide not found" });

    const existingRating = guide.ratings.find(
      (r) => r.user.toString() === userId
    );
    if (existingRating) {
      existingRating.rating = rating;
      existingRating.comment = comment || existingRating.comment;
      existingRating.createdAt = new Date();
    } else {
      guide.ratings.push({ user: userId, rating, comment });
    }

    guide.averageRating = calculateAverage(guide.ratings);
    await guide.save();

    res.json({
      msg: "Guide rated successfully",
      averageRating: guide.averageRating,
    });
  } catch (err) {
    console.error("Rate guide error:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

// controllers/jeepController.js
const Jeep = require("../models/Jeep");

/**
 * GET /api/jeeps/available
 * Query params: minRating, maxPrice, capacity
 */
exports.getAvailableJeeps = async (req, res) => {
  try {
    const { minRating, maxPrice, capacity } = req.query;

    let filter = { isAvailable: true };

    if (minRating) {
      const rating = parseFloat(minRating);
      if (!isNaN(rating) && rating >= 1 && rating <= 5) {
        filter.averageRating = { $gte: rating };
      }
    }

    if (maxPrice) {
      const price = parseFloat(maxPrice);
      if (!isNaN(price) && price > 0) {
        filter.pricePerSlot = { $lte: price };
      }
    }

    if (capacity) {
      const cap = parseInt(capacity, 10);
      if (!isNaN(cap) && cap >= 4) {
        filter.capacity = { $gte: cap };
      }
    }

    const jeeps = await Jeep.find(filter)
      .populate("owner", "name phone")
      .sort({ averageRating: -1, pricePerSlot: 1 })
      .select("-__v");

    res.json(jeeps);
  } catch (err) {
    console.error("Error fetching jeeps:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

/**
 * PATCH /api/jeeps/:id/availability
 * Body: { isAvailable: true/false }
 */
exports.updateJeepAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({ msg: "isAvailable must be true or false" });
    }

    const jeep = await Jeep.findByIdAndUpdate(
      id,
      { isAvailable },
      { new: true, runValidators: true }
    ).populate("owner", "name");

    if (!jeep) {
      return res.status(404).json({ msg: "Jeep not found" });
    }

    res.json({
      msg: "Jeep availability updated",
      jeep: {
        id: jeep._id,
        vehicleNumber: jeep.vehicleNumber,
        capacity: jeep.capacity,
        pricePerSlot: jeep.pricePerSlot,
        isAvailable: jeep.isAvailable,
        averageRating: jeep.averageRating,
        owner: jeep.owner,
      },
    });
  } catch (err) {
    console.error("Error updating jeep:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

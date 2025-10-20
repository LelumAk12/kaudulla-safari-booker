// controllers/guideController.js
const Guide = require("../models/Guide");

/**
 * GET /api/guides/available
 * Query params: minRating, language, minExperience
 */
exports.getAvailableGuides = async (req, res) => {
  try {
    const { minRating, language, minExperience } = req.query;

    let filter = { isAvailable: true };

    if (minRating) {
      const rating = parseFloat(minRating);
      if (!isNaN(rating) && rating >= 1 && rating <= 5) {
        filter.averageRating = { $gte: rating };
      }
    }

    if (language) {
      // Case-insensitive match
      filter.languages = { $regex: new RegExp(language, "i") };
    }

    if (minExperience) {
      const exp = parseInt(minExperience, 10);
      if (!isNaN(exp) && exp >= 1) {
        filter.experienceYears = { $gte: exp };
      }
    }

    const guides = await Guide.find(filter)
      .populate("user", "name email")
      .sort({ averageRating: -1, experienceYears: -1 })
      .select("-__v");

    res.json(guides);
  } catch (err) {
    console.error("Error fetching guides:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

/**
 * PATCH /api/guides/:id/availability
 * Body: { isAvailable: true/false }
 */
exports.updateGuideAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({ msg: "isAvailable must be true or false" });
    }

    const guide = await Guide.findByIdAndUpdate(
      id,
      { isAvailable },
      { new: true, runValidators: true }
    ).populate("user", "name email");

    if (!guide) {
      return res.status(404).json({ msg: "Guide not found" });
    }

    res.json({
      msg: "Guide availability updated",
      guide: {
        id: guide._id,
        licenseNumber: guide.licenseNumber,
        languages: guide.languages,
        experienceYears: guide.experienceYears,
        hourlyRate: guide.hourlyRate,
        isAvailable: guide.isAvailable,
        averageRating: guide.averageRating,
        user: guide.user,
      },
    });
  } catch (err) {
    console.error("Error updating guide:", err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

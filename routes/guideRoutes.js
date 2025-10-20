// routes/guideRoutes.js
const express = require("express");
const router = express.Router();
const guideController = require("../controllers/guideController");
const authMiddleware = require("../middleware/authMiddleware");

// Public: view available guides
router.get("/available", guideController.getAvailableGuides);

// Protected: update availability
router.patch(
  "/:id/availability",
  authMiddleware,
  guideController.updateGuideAvailability
);

module.exports = router;

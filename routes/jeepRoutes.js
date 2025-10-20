// routes/jeepRoutes.js
const express = require("express");
const router = express.Router();
const jeepController = require("../controllers/jeepController");
const authMiddleware = require("../middleware/authMiddleware");

// Public: anyone can view available jeeps
router.get("/available", jeepController.getAvailableJeeps);

// Protected: only owners/admins can update
router.patch(
  "/:id/availability",
  authMiddleware,
  jeepController.updateJeepAvailability
);

module.exports = router;

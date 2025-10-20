// routes/ratingRoutes.js
const express = require("express");
const router = express.Router();
const ratingController = require("../controllers/ratingController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/jeeps/:jeepId/rate", authMiddleware, ratingController.rateJeep);
router.post(
  "/guides/:guideId/rate",
  authMiddleware,
  ratingController.rateGuide
);

module.exports = router;

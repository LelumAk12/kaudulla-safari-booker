const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/register-jeep", authController.registerJeep);
router.post("/register-guide", authController.registerGuide);

module.exports = router;

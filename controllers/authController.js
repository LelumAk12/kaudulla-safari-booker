const User = require("../models/User");
const Jeep = require("../models/Jeep");
const Guide = require("../models/Guide");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const generateToken = (user) => {
  return jwt.sign(
    { user: { id: user.id, role: user.role, email: user.email } },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, nationality } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: "User already exists" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      nationality,
    });
    await user.save();

    res
      .status(201)
      .json({
        token: generateToken(user),
        user: { id: user.id, name, email, role: user.role },
      });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });

    res.json({
      token: generateToken(user),
      user: { id: user.id, name: user.name, email, role: user.role },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.registerJeep = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      vehicleNumber,
      capacity,
      pricePerSlot,
    } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "jeep_owner",
      nationality: "local",
    });
    await user.save();

    const jeep = new Jeep({
      owner: user._id,
      vehicleNumber,
      capacity,
      pricePerSlot,
      isAvailable: true,
    });
    await jeep.save();

    res.status(201).json({ msg: "Jeep registered", jeepId: jeep._id });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

exports.registerGuide = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      licenseNumber,
      languages,
      experienceYears,
      hourlyRate,
    } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "guide",
      nationality: "local",
    });
    await user.save();

    const guide = new Guide({
      user: user._id,
      licenseNumber,
      languages: Array.isArray(languages) ? languages : [languages],
      experienceYears,
      hourlyRate,
      isAvailable: true,
    });
    await guide.save();

    res.status(201).json({ msg: "Guide registered", guideId: guide._id });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: "Server error" });
  }
};

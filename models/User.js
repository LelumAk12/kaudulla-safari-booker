const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["tourist", "guide", "jeep_owner", "admin"],
      default: "tourist",
    },
    nationality: { type: String, enum: ["local", "foreign"], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

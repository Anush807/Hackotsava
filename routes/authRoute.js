import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Employee from "../models/Employee.js";

const router = express.Router();

// Register (Admin only for hackathon setup)
router.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!email.endsWith("@karmicsolutions.com")) {
    return res.status(400).json({ message: "Only Karmic Solutions emails allowed" });
  }

  const existing = await Employee.findOne({ email });
  if (existing) return res.status(400).json({ message: "User already exists" });

  const hash = await bcrypt.hash(password, 10);
  const user = await Employee.create({ name, email, passwordHash: hash, role });

  res.status(201).json({ message: "Registered successfully" });
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await Employee.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d"
  });

  res.json({ token, role: user.role, name: user.name });
});

export default router;

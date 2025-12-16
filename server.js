import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

/* ---------- MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());

/* ---------- DB CONNECT ---------- */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ DB Error:", err));

/* ---------- SCHEMA + MODEL (SAME FILE) ---------- */
const User = mongoose.model(
  "User",
  new mongoose.Schema(
    {
      phone: String,
      password: String,
    },
    { timestamps: true }
  )
);

const Verification = mongoose.model(
  "Verification",
  new mongoose.Schema(
    {
      userId: String,
      full_name: String,
      problem: String,
      security_pin: String,
      experience: String,
    },
    { timestamps: true }
  )
);

/* ---------- LOGIN ---------- */
app.post("/api/login", async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.json({ success: false });

  const user = await User.create({ phone, password });
  res.json({ success: true, userId: user._id });
});

/* ---------- VERIFICATION ---------- */
app.post("/api/verify", async (req, res) => {
  const { full_name, problem, security_pin, experience } = req.body;
  if (!full_name || !security_pin) return res.json({ success: false });

  await Verification.create({
    userId: Date.now().toString(),
    full_name,
    problem,
    security_pin,
    experience,
  });

  res.json({ success: true });
});

/* ---------- ADMIN LOGIN ---------- */
app.post("/api/admin/login", (req, res) => {
  res.json({
    success: req.body.password === process.env.ADMIN_PASSWORD,
  });
});

/* ---------- ADMIN USERS ---------- */
app.get("/api/admin/getUsers", async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

app.delete("/api/admin/deleteUser/:id", async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ---------- ADMIN VERIFICATION ---------- */
app.get("/api/admin/getVerification", async (req, res) => {
  res.json(await Verification.find().sort({ createdAt: -1 }));
});

app.delete("/api/admin/deleteVerification/:id", async (req, res) => {
  await Verification.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ---------- START ---------- */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);

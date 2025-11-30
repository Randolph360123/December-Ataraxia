import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/user.js"; // ✅ make sure this exists
import journalRoute from "./routes/journalRoute.js";
import authRoute from "./routes/authenticationRoute.js";
import chatRoute from "./routes/chatRoute.js";
import ollamaRoute from "./routes/ollamaRoute.js";
import userRoutes from "./routes/userRoute.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// ✅ Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ JWT secret
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// ✅ Login route with JWT
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    // ✅ Create a token that expires in 1 day
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1d" });

    // ✅ Return both user and token
    res.json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        isGuest: false,
      },
    });
  } catch (err) {
    console.error("❌ Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Middleware: verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// ✅ Register routes correctly
app.use("/api/journal", verifyToken, journalRoute);
app.use("/api/auth", authRoute);
app.use("/api/chat", chatRoute);
app.use("/api/ollama", ollamaRoute);
app.use("/api/user", userRoutes);

// ✅ Optional test route
app.get("/", (req, res) => res.send("Server is running ✅"));

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));

import express from "express";
import jwt from "jsonwebtoken";
import Journal from "../models/journalEntry.js";

const router = express.Router();

// ✅ Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id; // ✅ attach user ID to request
    next();
  } catch (err) {
    console.error("❌ Invalid token:", err.message);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

// Update favorite
router.put("/:id/favorite", async (req, res) => {
  try {
    const entry = await Journal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id }, // ensure the user owns it
      { favorite: req.body.favorite },
      { new: true }
    );
    if (!entry) return res.status(404).json({ error: "Journal entry not found" });
    res.json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update favorite" });
  }
});

// ✅ Create new journal entry (requires token)
router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required." });
    }

    const newJournal = new Journal({
      title,
      content,
      userId: req.userId, // ✅ from decoded token
    });

    await newJournal.save();
    res.status(201).json(newJournal);
  } catch (err) {
    console.error("❌ Error saving journal:", err);
    res.status(500).json({ message: "Failed to save journal." });
  }
});

// ✅ Get all journals for the logged-in user (requires token)
router.get("/", verifyToken, async (req, res) => {
  try {
    const journals = await Journal.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(journals);
  } catch (err) {
    console.error("❌ Error fetching journals:", err);
    res.status(500).json({ message: "Failed to fetch journals." });
  }
});

// ✅ Update a journal entry (requires token)
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { title, content } = req.body;

    const updated = await Journal.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId }, // ✅ ensure user owns it
      { title, content },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Journal not found or not yours." });
    }

    res.status(200).json(updated);
  } catch (err) {
    console.error("❌ Error updating journal:", err);
    res.status(500).json({ message: "Failed to update journal." });
  }
});

// ✅ Delete a journal entry
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Journal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id, // ✅ ensure ownership
    });

    if (!deleted) {
      return res.status(404).json({ message: "Journal not found or not yours." });
    }

    res.status(200).json({ message: "Journal deleted successfully." });
  } catch (err) {
    console.error("❌ Error deleting journal:", err);
    res.status(500).json({ message: "Failed to delete journal." });
  }
});


export default router;

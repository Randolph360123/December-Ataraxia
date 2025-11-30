import express from "express";
import User from "../models/user.js";

const router = express.Router();

// PUT /api/user/profile-picture
router.put("/profile-picture", async (req, res) => {
  try {
    const { userId, profilePicture } = req.body;

    if (!userId || !profilePicture) {
      return res.status(400).json({ message: "Missing data." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePicture },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({
      message: "Profile picture updated.",
      profilePicture: updatedUser.profilePicture,
    });

  } catch (err) {
    console.error("Error updating profile:", err);
    res.status(500).json({ message: "Server error." });
  }
});

// GET /api/user/:id
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Server error." });
  }
});

router.put("/dark-mode", async (req, res) => {
  try {
    const { userId, darkMode } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { darkMode },
      { new: true }
    );

    res.json({ success: true, darkMode: user.darkMode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

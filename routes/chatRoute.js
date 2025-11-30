// routes/chatRoute.js
import express from "express";
import mongoose from "mongoose";
import Chat from "../models/chat.js";

const router = express.Router();

/* 🟢 Save Chat */
router.post("/", async (req, res) => {
  try {
    const { userId, sessionId, messages, title, date } = req.body;

    if (!userId || !sessionId || !messages)
      return res.status(400).json({ message: "Missing required fields" });

    // Check if this session already exists
    let chat = await Chat.findOne({ sessionId, userId });
    
    if (chat) {
    const updatedChat = await Chat.findOneAndUpdate(
      { userId, sessionId },
      {
        $set: { title, date },
        $push: { messages: { $each: messages } }
      },
      { upsert: true, new: true }
    );

      return res.status(200).json({ message: "Chat updated", chat: updatedChat });
    }

    // Create a new chat
    const newChat = new Chat({ userId, sessionId, messages, title, date });
    await newChat.save();

    res.status(201).json({ message: "Chat saved successfully", chat: newChat });
  } catch (err) {
    console.error("❌ Error saving chat:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

/* 🟢 Get all chats for a specific user */
router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const chats = await Chat.find({ userId }).sort({ date: -1 });
    res.status(200).json(chats);
  } catch (err) {
    console.error("❌ Error fetching chats:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

/* 🟢 Get single chat by MongoDB ID */
router.get("/single/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || id === "undefined") {
      return res.status(400).json({ message: "Invalid chat ID" });
    }

    const chat = await Chat.findById(id);
    if (!chat) return res.status(404).json({ message: "Chat not found" });

    res.status(200).json(chat);
  } catch (err) {
    console.error("❌ Error fetching chat:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


/* 🟢 Update chat title */
router.put("/:sessionId", async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { title } = req.body;

    const updatedChat = await Chat.findOneAndUpdate(
      { sessionId },
      { title, date: new Date() },
      { new: true }
    );

    if (!updatedChat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    res.status(200).json({ message: "Chat title updated", chat: updatedChat });
  } catch (err) {
    console.error("❌ Error updating chat title:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log("🗑️ Deleting chat with ID:", id);

    // Guests are local only
    if (id.startsWith("guest_") || id.startsWith("unknown_")) {
      return res.status(400).json({ error: "Guest chats are local only" });
    }

    // ✅ Only accept MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid chat ID format" });
    }

    const chat = await Chat.findByIdAndDelete(id);

    if (!chat) {
      console.warn("⚠️ Chat not found for ID:", id);
      return res.status(404).json({ error: "Chat not found" });
    }

    console.log("✅ Chat deleted:", chat._id);
    res.json({ message: "Chat deleted successfully" });
  } catch (error) {
    console.error("❌ Server error deleting chat:", error.message);
    res.status(500).json({ 
      error: "Server error deleting chat", 
      details: error.message 
    });
  }
});

export default router;

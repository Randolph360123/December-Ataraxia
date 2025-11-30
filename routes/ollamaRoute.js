import express from "express";
import fetch from "node-fetch";
import Chat from "../models/chat.js";

const router = express.Router();

router.post("/", async (req, res) => {
  const { prompt, userId, sessionId } = req.body;

  // ✅ Check for required fields first
  if (!userId || !sessionId) {
    console.error("❌ Missing userId or sessionId", { userId, sessionId });
    return res.status(400).json({ error: "Missing userId or sessionId" });
  }

  try {
    // ✅ Call Ollama
    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "phi3:mini",
        prompt,
        stream: false,
      }),
    });

    const text = await response.text();
    console.log("🧠 Ollama raw response:", text);

    // ✅ Safely extract last JSON object from Ollama's output
    const jsonMatches = text.trim().match(/\{.*\}/gs);
    const lastJson = jsonMatches ? jsonMatches.pop() : null;
    if (!lastJson) throw new Error("No valid JSON response from Ollama");

    const data = JSON.parse(lastJson);
    const reply = data.response || "No response from AI";

    // ✅ Save chat only AFTER we have the reply
    const newChat = new Chat({
      userId,
      sessionId,
      userPrompt: prompt,
      aiResponse: reply,
    });
    await newChat.save();

    console.log("💾 Chat saved successfully:", newChat._id);
    res.json({ reply });
  } catch (err) {
    console.error("❌ Ollama Error:", err);
    res.status(500).json({ error: err.message || "AI backend not reachable" });
  }
});

export default router;

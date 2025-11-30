  // models/chat.js
  import mongoose from "mongoose";

  const messageSchema = new mongoose.Schema({
    role: { type: String, required: true }, // "user" or "ataraxia"
    content: { type: String, required: true },
  });

 const chatSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  sessionId: { type: String, required: true },
  messages: { type: Array, required: true },
  title: String,
  date: { type: Date, default: Date.now }
});

export default mongoose.model("Chat", chatSchema);

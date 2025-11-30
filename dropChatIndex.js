import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); // Load .env file

const MONGO_URI = process.env.MONGO_URI;

async function run() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);

    console.log("Connected! Dropping index userId_1_sessionId_1...");

    const result = await mongoose.connection.db
      .collection("chats")
      .dropIndex("userId_1_sessionId_1");

    console.log("✅ Index dropped:", result);

    process.exit(0);
  } catch (err) {
    console.error("⚠️ Error:", err.message);
    console.error("If it says 'index not found', it's OK.");
    process.exit(1);
  }
}

run();

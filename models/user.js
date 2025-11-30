import mongoose from "mongoose";
import User from "../models/user.js";
import express from "express";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profilePicture: { type: String, default: null },
  darkMode: { type: Boolean, default: false }
});

export default mongoose.model("User", userSchema);

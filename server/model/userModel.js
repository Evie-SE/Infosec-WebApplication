import mongoose from "mongoose";
import { buildProfile } from "../utils/profile.js";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["admin", "staff", "seller", "customer"],
    default: "staff"
  },
  profile: {
    displayName: { type: String, trim: true },
    bio: { type: String, trim: true },
    avatarUrl: { type: String, trim: true }
  }
}, { timestamps: true });

userSchema.pre("save", async function () {
  if (!this.profile?.avatarUrl) {
    this.profile = buildProfile(this);
  }
});

export default mongoose.model("User", userSchema);
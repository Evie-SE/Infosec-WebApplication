import mongoose from "mongoose";
import bcrypt from "bcryptjs";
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
    lowercase: true,
    trim: true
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
  if (this.isModified("password") && !this.password.startsWith("$2")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = async function (candidate) {
  const ok = await bcrypt.compare(candidate, this.password);
  if (ok) return true;
  // Support legacy plaintext passwords and migrate them on successful login.
  if (candidate === this.password) {
    this.password = candidate;
    await this.save();
    return true;
  }
  return false;
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model("User", userSchema);
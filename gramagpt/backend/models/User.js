import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { ROLE_VALUES, ROLES } from "../utils/roles.js";

const { Schema } = mongoose;

const userSettingsSchema = new Schema(
  {
    theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
    textSize: { type: String, enum: ["normal", "large", "extra-large"], default: "normal" },
    notificationPreferences: {
      inApp: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
    },
  },
  { _id: false },
);

const farmerProfileSchema = new Schema(
  {
    isRegistered: { type: Boolean, default: false },
    mandal: { type: String, trim: true, maxlength: 80, default: "" },
    village: { type: String, trim: true, maxlength: 80, default: "" },
    landAcres: { type: Number, min: 0, max: 1000, default: null },
    landType: { type: String, enum: ["own", "tenant", "podu", "other", ""], default: "" },
    irrigation: { type: String, enum: ["rainfed", "borewell", "canal", "stream", "drip", "other", ""], default: "" },
    crops: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    farmerGroup: { type: String, trim: true, maxlength: 120, default: "" },
    interests: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    updatedAt: { type: Date, default: null },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    phone: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
    avatarUrl: { type: String, trim: true, maxlength: 512, default: null },
    passwordHash: { type: String, required: true, select: false },
    roles: {
      type: [{ type: String, enum: ROLE_VALUES }],
      default: [ROLES.CITIZEN],
      validate: {
        validator: (roles) => roles.length > 0,
        message: "A user must have at least one role",
      },
    },
    villageId: { type: Schema.Types.ObjectId, ref: "Village", default: null },
    preferredLanguage: { type: String, enum: ["te", "en", "hi"], default: "te" },
    settings: { type: userSettingsSchema, default: () => ({}) },
    farmerProfile: { type: farmerProfileSchema, default: () => ({}) },
    isActive: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0, select: false },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    isSampleData: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

userSchema.index({ villageId: 1, roles: 1, isActive: 1, name: 1 });
userSchema.index({ roles: 1, isActive: 1, name: 1 });

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("passwordHash")) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;


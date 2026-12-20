import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    businessId: {
      type: String,
      required: true,
      default: 'default-business',
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'manager', 'cashier', 'kitchen'],
      default: 'cashier',
      index: true,
    },
    customPermissions: {
      type: [String],
      default: undefined,
    },
    pin: {
      type: String,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: Date,
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false,
    },
    shiftStatus: {
      type: String,
      enum: ['off', 'on'],
      default: 'off',
    },
  },
  { timestamps: true }
);

userSchema.index({ businessId: 1, role: 1 });

const User = mongoose.model('User', userSchema);
export default User;

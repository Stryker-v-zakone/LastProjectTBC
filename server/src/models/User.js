import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ACTIVITY_LEVELS, PRIMARY_GOALS } from '../utils/validators.js';

const AVATAR_COLORS = [
  '#0F766E',
  '#059669',
  '#0284C7',
  '#0D9488',
  '#15803D',
  '#0369A1',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'სახელი აუცილებელია'],
      trim: true,
      minlength: [2, 'სახელი უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს'],
      maxlength: [60, 'სახელი არ უნდა აღემატებოდეს 60 სიმბოლოს'],
    },
    email: {
      type: String,
      required: [true, 'ელ-ფოსტა აუცილებელია'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'არასწორი ელ-ფოსტის ფორმატი'],
    },
    password: {
      type: String,
      required: [true, 'პაროლი აუცილებელია'],
      minlength: [8, 'პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს'],
      select: false,
    },
    avatarColor: {
      type: String,
      default: () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    },
    profile: {
      age: { type: Number, min: 12, max: 120, default: null },
      heightCm: { type: Number, min: 100, max: 250, default: null },
      weightKg: { type: Number, min: 30, max: 300, default: null },
      activityLevel: {
        type: String,
        enum: ACTIVITY_LEVELS,
        default: 'moderate',
      },
      primaryGoal: {
        type: String,
        enum: PRIMARY_GOALS,
        default: 'improve_energy',
      },
    },
    goals: {
      calories: { type: Number, min: 800, max: 8000, default: 2000 },
      waterMl: { type: Number, min: 500, max: 10000, default: 2500 },
      workoutMinutes: { type: Number, min: 5, max: 480, default: 45 },
      sleepHours: { type: Number, min: 4, max: 14, default: 8 },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    avatarColor: this.avatarColor,
    profile: this.profile,
    goals: this.goals,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model('User', userSchema);

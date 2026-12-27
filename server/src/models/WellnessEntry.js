import mongoose from 'mongoose';
import { CATEGORIES, INTENSITIES, MOODS } from '../utils/validators.js';

const wellnessEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'სათაური აუცილებელია'],
      trim: true,
      minlength: [2, 'სათაური უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს'],
      maxlength: [100, 'სათაური არ უნდა აღემატებოდეს 100 სიმბოლოს'],
    },
    category: {
      type: String,
      required: [true, 'კატეგორია აუცილებელია'],
      enum: {
        values: CATEGORIES,
        message: 'არასწორი კატეგორია',
      },
      index: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
    calories: { type: Number, min: 0, max: 10000, default: 0 },
    waterMl: { type: Number, min: 0, max: 10000, default: 0 },
    durationMinutes: { type: Number, min: 0, max: 1440, default: 0 },
    sleepHours: { type: Number, min: 0, max: 24, default: 0 },
    intensity: {
      type: String,
      enum: [...INTENSITIES, null],
      default: null,
    },
    mood: {
      type: String,
      enum: MOODS,
      default: 'good',
    },
    completed: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'შენიშვნა არ უნდა აღემატებოდეს 1000 სიმბოლოს'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

wellnessEntrySchema.index({ user: 1, date: -1 });

export const WellnessEntry = mongoose.model('WellnessEntry', wellnessEntrySchema);

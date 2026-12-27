import mongoose from 'mongoose';

const aiMessageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    type: {
      type: String,
      enum: ['chat', 'meal-plan', 'workout-plan', 'weekly-analysis'],
      default: 'chat',
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

aiMessageSchema.index({ user: 1, createdAt: 1 });

export const AiMessage = mongoose.model('AiMessage', aiMessageSchema);

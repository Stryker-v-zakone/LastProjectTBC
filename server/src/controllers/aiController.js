import { AiMessage } from '../models/AiMessage.js';
import { WellnessEntry } from '../models/WellnessEntry.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { chatWithCoach, generateWellnessPlan } from '../services/geminiService.js';

async function getRecentEntriesForContext(userId) {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  return WellnessEntry.find({
    user: userId,
    date: { $gte: weekAgo },
  })
    .sort({ date: -1 })
    .limit(30)
    .lean();
}

export const getHistory = asyncHandler(async (req, res) => {
  const messages = await AiMessage.find({ user: req.user._id })
    .sort({ createdAt: 1 })
    .limit(60);

  res.status(200).json({
    success: true,
    data: { messages },
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { message } = req.body;

  const [recentEntries, history] = await Promise.all([
    getRecentEntriesForContext(req.user._id),
    AiMessage.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const reply = await chatWithCoach({
    user: req.user,
    recentEntries,
    history: history.reverse(),
    message,
  });

  const [userMessage, assistantMessage] = await AiMessage.create([
    { user: req.user._id, role: 'user', type: 'chat', content: message },
    { user: req.user._id, role: 'assistant', type: 'chat', content: reply },
  ]);

  res.status(201).json({
    success: true,
    data: { userMessage, assistantMessage },
  });
});

export const generatePlan = asyncHandler(async (req, res) => {
  const { type, preferences } = req.body;
  const recentEntries = await getRecentEntriesForContext(req.user._id);

  const { prompt, reply } = await generateWellnessPlan({
    user: req.user,
    recentEntries,
    type,
    preferences,
  });

  const [userMessage, assistantMessage] = await AiMessage.create([
    { user: req.user._id, role: 'user', type, content: prompt },
    { user: req.user._id, role: 'assistant', type, content: reply },
  ]);

  res.status(201).json({
    success: true,
    message: 'პერსონალური AI გეგმა წარმატებით შეიქმნა',
    data: { userMessage, assistantMessage },
  });
});

export const clearHistory = asyncHandler(async (req, res) => {
  await AiMessage.deleteMany({ user: req.user._id });
  res.status(200).json({
    success: true,
    message: 'AI საუბრის ისტორია გასუფთავდა',
  });
});

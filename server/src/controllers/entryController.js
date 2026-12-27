import { WellnessEntry } from '../models/WellnessEntry.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { CATEGORIES } from '../utils/validators.js';

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export const getEntries = asyncHandler(async (req, res) => {
  const { category, search, startDate, endDate, sort = '-date', limit = 50, page = 1 } =
    req.query;

  const filter = { user: req.user._id };

  if (category && category !== 'all' && CATEGORIES.includes(category)) {
    filter.category = category;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { notes: { $regex: escaped, $options: 'i' } },
    ];
  }

  if (startDate || endDate) {
    filter.date = {};
    if (startDate && !Number.isNaN(Date.parse(startDate))) {
      filter.date.$gte = startOfDay(startDate);
    }
    if (endDate && !Number.isNaN(Date.parse(endDate))) {
      filter.date.$lte = endOfDay(endDate);
    }
    if (Object.keys(filter.date).length === 0) {
      delete filter.date;
    }
  }

  const allowedSorts = {
    '-date': { date: -1, createdAt: -1 },
    date: { date: 1, createdAt: 1 },
    '-calories': { calories: -1, date: -1 },
    '-durationMinutes': { durationMinutes: -1, date: -1 },
    title: { title: 1 },
  };
  const sortOption = allowedSorts[sort] || allowedSorts['-date'];

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [entries, total] = await Promise.all([
    WellnessEntry.find(filter).sort(sortOption).skip(skip).limit(safeLimit),
    WellnessEntry.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      entries,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        pages: Math.ceil(total / safeLimit) || 1,
      },
    },
  });
});

export const getEntryById = asyncHandler(async (req, res, next) => {
  const entry = await WellnessEntry.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!entry) {
    return next(new AppError('ჩანაწერი ვერ მოიძებნა', 404));
  }

  res.status(200).json({
    success: true,
    data: { entry },
  });
});

export const createEntry = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    user: req.user._id,
    date: req.body.date ? new Date(req.body.date) : new Date(),
  };

  const entry = await WellnessEntry.create(payload);

  res.status(201).json({
    success: true,
    message: 'ჩანაწერი წარმატებით დაემატა',
    data: { entry },
  });
});

export const updateEntry = asyncHandler(async (req, res, next) => {
  const updateData = { ...req.body };
  if (updateData.date) {
    updateData.date = new Date(updateData.date);
  }

  const entry = await WellnessEntry.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: updateData },
    { new: true, runValidators: true }
  );

  if (!entry) {
    return next(new AppError('ჩანაწერი ვერ მოიძებნა', 404));
  }

  res.status(200).json({
    success: true,
    message: 'ჩანაწერი წარმატებით განახლდა',
    data: { entry },
  });
});

export const deleteEntry = asyncHandler(async (req, res, next) => {
  const entry = await WellnessEntry.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!entry) {
    return next(new AppError('ჩანაწერი ვერ მოიძებნა', 404));
  }

  res.status(200).json({
    success: true,
    message: 'ჩანაწერი წაიშალა',
    data: { id: entry._id },
  });
});

export const getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);

  const weekStart = startOfDay(new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000));

  const [weekEntries, totalCount, recentEntries] = await Promise.all([
    WellnessEntry.find({
      user: req.user._id,
      date: { $gte: weekStart, $lte: todayEnd },
    }).sort({ date: -1 }),
    WellnessEntry.countDocuments({ user: req.user._id }),
    WellnessEntry.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 }).limit(5),
  ]);

  const today = {
    calories: 0,
    waterMl: 0,
    workoutMinutes: 0,
    sleepHours: 0,
    mindfulnessMinutes: 0,
    entriesCount: 0,
  };

  const categoryTotals = {
    meal: 0,
    workout: 0,
    water: 0,
    sleep: 0,
    mindfulness: 0,
  };

  // Build 7-day buckets keyed by YYYY-MM-DD
  const dayBuckets = {};
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    dayBuckets[key] = {
      date: key,
      calories: 0,
      waterMl: 0,
      workoutMinutes: 0,
      sleepHours: 0,
      count: 0,
    };
  }

  for (const entry of weekEntries) {
    categoryTotals[entry.category] = (categoryTotals[entry.category] || 0) + 1;
    const entryDate = new Date(entry.date);
    const key = entryDate.toISOString().slice(0, 10);

    if (dayBuckets[key]) {
      dayBuckets[key].calories += entry.calories || 0;
      dayBuckets[key].waterMl += entry.waterMl || 0;
      if (entry.category === 'workout') {
        dayBuckets[key].workoutMinutes += entry.durationMinutes || 0;
      }
      if (entry.category === 'sleep') {
        dayBuckets[key].sleepHours += entry.sleepHours || 0;
      }
      dayBuckets[key].count += 1;
    }

    if (entryDate >= todayStart && entryDate <= todayEnd) {
      today.entriesCount += 1;
      today.calories += entry.calories || 0;
      today.waterMl += entry.waterMl || 0;
      if (entry.category === 'workout') {
        today.workoutMinutes += entry.durationMinutes || 0;
      }
      if (entry.category === 'sleep') {
        today.sleepHours += entry.sleepHours || 0;
      }
      if (entry.category === 'mindfulness') {
        today.mindfulnessMinutes += entry.durationMinutes || 0;
      }
    }
  }

  // Calculate active streak within recent days
  let streakDays = 0;
  const daysArray = Object.values(dayBuckets);
  for (let i = daysArray.length - 1; i >= 0; i -= 1) {
    if (daysArray[i].count > 0) {
      streakDays += 1;
    } else if (i === daysArray.length - 1) {
      // Allow continuing streak if user hasn't logged yet today
      continue;
    } else {
      break;
    }
  }

  res.status(200).json({
    success: true,
    data: {
      today,
      goals: req.user.goals,
      streakDays,
      totalEntries: totalCount,
      weekEntriesCount: weekEntries.length,
      categoryTotals,
      dailySeries: daysArray,
      recentEntries,
    },
  });
});

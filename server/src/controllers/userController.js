import { asyncHandler } from '../utils/asyncHandler.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, profile, goals } = req.body;
  const user = req.user;

  if (name !== undefined) {
    user.name = name;
  }

  if (profile) {
    user.profile = {
      age: profile.age !== undefined ? profile.age : user.profile?.age ?? null,
      heightCm:
        profile.heightCm !== undefined
          ? profile.heightCm
          : user.profile?.heightCm ?? null,
      weightKg:
        profile.weightKg !== undefined
          ? profile.weightKg
          : user.profile?.weightKg ?? null,
      activityLevel:
        profile.activityLevel ?? user.profile?.activityLevel ?? 'moderate',
      primaryGoal:
        profile.primaryGoal ?? user.profile?.primaryGoal ?? 'improve_energy',
    };
  }

  if (goals) {
    user.goals = {
      calories: goals.calories ?? user.goals?.calories ?? 2000,
      waterMl: goals.waterMl ?? user.goals?.waterMl ?? 2500,
      workoutMinutes:
        goals.workoutMinutes ?? user.goals?.workoutMinutes ?? 45,
      sleepHours: goals.sleepHours ?? user.goals?.sleepHours ?? 8,
    };
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'პროფილი და მიზნები განახლდა',
    data: {
      user: user.toPublicJSON(),
    },
  });
});

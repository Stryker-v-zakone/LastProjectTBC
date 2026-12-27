import {
  Utensils,
  Dumbbell,
  Droplets,
  Moon,
  Sparkles,
} from 'lucide-react';

const ICONS = {
  meal: Utensils,
  workout: Dumbbell,
  water: Droplets,
  sleep: Moon,
  mindfulness: Sparkles,
};

export function CategoryIcon({ category, className = 'h-5 w-5' }) {
  const Icon = ICONS[category] || Sparkles;
  return <Icon className={className} />;
}

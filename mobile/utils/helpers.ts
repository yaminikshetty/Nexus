import { formatDistanceToNow } from 'date-fns';

export function timeAgo(dateStr: string) {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return 'just now';
  }
}

export function sentimentColor(label: string, colors: any) {
  if (label === 'Positive') return colors.positive;
  if (label === 'Negative') return colors.negative;
  return colors.primary;
}

export function scoreColor(score: number, invert = false, colors: any) {
  const good = invert ? score < 0.3 : score > 0.6;
  return good ? colors.positive : score > 0.4 ? colors.amber : colors.negative;
}

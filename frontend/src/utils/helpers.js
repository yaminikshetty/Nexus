import { formatDistanceToNow } from 'date-fns'

export function timeAgo(dateStr) {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true })
  } catch {
    return 'just now'
  }
}

export function sentimentColor(label) {
  if (label === 'Positive') return 'var(--positive)'
  if (label === 'Negative') return 'var(--negative)'
  return 'var(--primary)'
}

export function sentimentWidth(score) {
  // score: -1 to 1 → 0-100%
  return `${Math.round((Math.abs(score)) * 100)}%`
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val))
}

export function scoreColor(score, invert = false) {
  const good = invert ? score < 0.3 : score > 0.6
  return good ? 'var(--positive)' : score > 0.4 ? 'var(--amber)' : 'var(--negative)'
}

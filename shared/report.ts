import { attainment, type Daily } from './model.ts'

export const metrics = {
  target: 'Target reached',
  sales: 'Sales',
  average: 'Average sale',
  items: 'Items per sale',
  learning: 'Lessons',
  practice: 'Practice',
  observed: 'Observed',
  demonstrated: 'Demonstrated',
  rating: 'Guest rating',
} as const
export type Metric = keyof typeof metrics
export const captions: Record<Metric, string> = {
  target: 'Sales as a share of assigned targets. Over 100% means the boutique exceeded its goal.',
  sales: 'Total receipt value in euros for each completed shift.',
  average: 'Total sales divided by transactions.',
  items: 'Units sold divided by transactions.',
  learning: 'Share of advisors who finished at least one assigned lesson on a shift.',
  practice: 'Share of advisors who finished optional practice.',
  observed: 'Share of advisors with a completed observation. Postponements stay open.',
  demonstrated:
    'Share of observed skills marked Demonstrated. Each skill uses its latest verdict per advisor and shift.',
  rating: 'Mean anonymous guest rating out of five. Days without feedback are left blank.',
}
// Use the underlying counts, so a low-volume day never carries disproportionate weight.
export function value(rows: Daily[], metric: Metric): number | null {
  if (!rows.length) return null
  const sum = (field: Exclude<keyof Daily, 'date'>) => rows.reduce((a, row) => a + row[field], 0)
  const ratio = (x: number, n: number, factor = 1) => (n ? (x * factor) / n : null)
  switch (metric) {
    case 'target':
      return attainment({ sales: sum('sales'), target: sum('target') })
    case 'sales':
      return sum('sales')
    case 'average':
      return ratio(sum('sales'), sum('count'))
    case 'items':
      return ratio(sum('units'), sum('count'))
    case 'learning':
      return ratio(sum('lessons'), sum('headcount'), 100)
    case 'practice':
      return ratio(sum('practice'), sum('headcount'), 100)
    case 'observed':
      return ratio(sum('observations'), sum('headcount'), 100)
    case 'demonstrated':
      return ratio(sum('demonstrated'), sum('checks'), 100)
    case 'rating':
      return ratio(sum('ratingSum'), sum('ratings'))
  }
}

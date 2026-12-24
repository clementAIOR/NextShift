export const skills = {
  listen: 'Read the customer',
  pair: 'Suggest a pairing',
  sample: 'Offer a scent trial',
  close: 'Close with care',
} as const
export type Skill = keyof typeof skills
export const boutiques = [
  {
    id: 'lumiere',
    name: 'Atelier Lumière',
    city: 'Paris',
    manager: 'Elena Costa',
    traffic: 'High traffic',
  },
  {
    id: 'riva',
    name: 'Casa Riva',
    city: 'Milan',
    manager: 'Bianca Moretti',
    traffic: 'Moderate traffic',
  },
  {
    id: 'nord',
    name: 'Studio Nord',
    city: 'Copenhagen',
    manager: 'Emil Lund',
    traffic: 'Moderate traffic',
  },
] as const
export type Boutique = (typeof boutiques)[number]['id']
export const people = [
  { id: 'maya', name: 'Maya Ellis', shop: 'lumiere' },
  { id: 'theo', name: 'Theo Laurent', shop: 'lumiere' },
  { id: 'ines', name: 'Ines Silva', shop: 'lumiere' },
  { id: 'gio', name: 'Gio Leone', shop: 'riva' },
  { id: 'livia', name: 'Livia De Luca', shop: 'riva' },
  { id: 'adam', name: 'Adam Rossi', shop: 'riva' },
  { id: 'vera', name: 'Vera Holm', shop: 'nord' },
  { id: 'ali', name: 'Ali Noor', shop: 'nord' },
  { id: 'eva', name: 'Eva Dahl', shop: 'nord' },
] as const
export type Person = (typeof people)[number]['id']
export const homeOf = (id: Person) => people.find((p) => p.id === id)!.shop
export const teamAt = (shop: Boutique) => people.filter((p) => p.shop === shop)
export const locationOf = (id: Person) => boutiques.find((b) => b.id === homeOf(id))!
export const skillKeys = Object.keys(skills) as Skill[]
export const roles = { advisor: 'Advisor', manager: 'Manager', office: 'Head office' } as const
export type Role = keyof typeof roles
export type Identity = { role: Role; person: Person }
export const results = {
  seen: 'Demonstrated',
  coach: 'Practise again',
  later: 'Observe later',
} as const
export type Outcome = keyof typeof results
export type Lane = 'focus' | 'personal'
export type Format = 'lesson' | 'guided' | 'stretch' | 'refresh'

export type Exercise = {
  lane: Lane
  skill: Skill
  format: Format
  title: string
  reason: string
  intro: string
  example: string
  seconds: number
  started: boolean
  total: number
  completed: number
  mistakes: number
  question: { prompt: string; options: string[]; hint?: string } | null
}
export type Receipt = { id: number; cents: number; units: number; created: string }
export type Observation = { outcome: Outcome; comment: string; created: string }
export type Stats = {
  id: Person
  name: string
  sales: number
  units: number
  count: number
  target: number
}
export type RecordOfSkill = {
  skill: Skill
  started: boolean
  passed: boolean
  observation: Observation | null
}
export type Recall = {
  skill: Skill
  sessions: number
  firstPass: number
  daysAgo: number | null
  dueIn: number | null
  lastOutcome: Outcome | null
  lastObserved: number | null
}
export type Prompt = { skill: Skill; priority: number; reason: string; behaviour: string }
export type Advisor = Stats & {
  records: RecordOfSkill[]
  recall: Recall[]
  prompt: Prompt
  tomorrow: { skill: Skill; reason: string }
  focus: Skill
  reflection: string
  nextPractice: string
  receipts: Receipt[]
  observation: Observation | null
  exercises: Record<Lane, Exercise>
}
export type Change = {
  id: number
  person: Person
  previous: number
  target: number
  reason: string
  created: string
}
export type PastShift = Stats & {
  date: string
  records: RecordOfSkill[]
  focus: Skill
  outcome: Outcome | null
  comment: string
  reflection: string
  passed: boolean
  extra: boolean
}
export type Activity = { lessons: number; practice: number; observations: number }
export type Daily = Activity & {
  date: string
  headcount: number
  sales: number
  target: number
  units: number
  count: number
  checks: number
  demonstrated: number
  ratingSum: number
  ratings: number
}
export type LocationReport = { shop: Boutique; live: Daily; past: Daily[] }
type Base = {
  date: string
  revision: number
  day: number
  shop: Boutique
  guest: { ratings: number; ratingSum: number }
}
export type State = Base &
  (
    | { role: 'office'; staff: Stats[]; changes: Change[]; activity: Activity; network: LocationReport[] }
    | { role: 'manager' | 'advisor'; staff: Advisor[]; history: PastShift[] }
  )
export type Action =
  | { type: 'sale'; cents: number; units: number }
  | { type: 'focus'; skill: Skill }
  | { type: 'reflect'; text: string }
  | { type: 'observe'; outcome: Outcome; comment: string; skill?: Skill }
  | { type: 'rating'; value: number }
  | { type: 'start'; lane: Lane }
  | { type: 'answer'; lane: Lane; step: number; choice: number }
  | { type: 'target'; cents: number; reason: string }
  | { type: 'advance'; code?: string }
  | { type: 'reset'; code?: string }
export type Feedback = { correct: boolean; text: string }
export type Reply = { state: State; feedback?: Feedback }

export const complete = (exercise: Exercise) => exercise.completed === exercise.total
export const doneCount = (a: Advisor) =>
  Number(a.records.some((r) => r.started)) +
  Number(a.records.some((r) => r.passed)) +
  Number(!!a.reflection)

// Reserve the 100% label for actual target attainment, including on tiny amounts.
export function attainment(a: { sales: number; target: number }) {
  if (!a.target) return 0
  const pct = (a.sales * 100) / a.target
  if (a.sales < a.target && pct >= 99) return Math.min(99.9, Math.floor(pct * 10) / 10)
  return Math.round(pct)
}
export function summarize(rows: Stats[]) {
  return rows.reduce(
    (s, a) => ({
      sales: s.sales + a.sales,
      count: s.count + a.count,
      units: s.units + a.units,
      target: s.target + a.target,
    }),
    { sales: 0, count: 0, units: 0, target: 0 },
  )
}

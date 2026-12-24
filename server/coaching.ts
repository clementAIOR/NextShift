import {
  skillKeys,
  skills,
  type Skill,
  type Recall,
  type Outcome,
  type Prompt,
  type RecordOfSkill,
} from '../shared/model.ts'
import { recommend, type Plan } from './lessons.ts'

export type EvidenceDay = {
  skill: Skill
  day: number
  completed: number
  mistakes: number
  outcome: Outcome | null
}

// Group both lanes into one retrieval opportunity per skill per day.
// A retry shortens the interval even when the final answer was correct.
export function memory(day: number, rows: EvidenceDay[]): Recall[] {
  return skillKeys.map((skill) => {
    const past = rows.filter((r) => r.skill === skill).sort((a, b) => b.day - a.day)
    const practice = past.filter((r) => r.completed || r.mistakes)
    const observations = past.filter((r) => r.outcome)
    const latest = practice[0]
    let streak = 0
    for (const r of practice) {
      if (!r.completed || r.mistakes) break
      streak++
    }
    const gap = [1, 3, 7, 14][Math.min(streak, 3)]
    const daysAgo = latest ? day - latest.day : null
    return {
      skill,
      sessions: practice.length,
      firstPass: practice.filter((r) => r.completed && !r.mistakes).length,
      daysAgo,
      dueIn: daysAgo === null ? null : gap - daysAgo,
      lastOutcome: observations[0]?.outcome ?? null,
      lastObserved: observations.length ? day - observations[0].day : null,
    }
  })
}

export function planFor(focus: Skill, records: RecordOfSkill[], memory: Recall[], misses: number): Plan {
  const active = records.find((r) => r.skill === focus)!
  const concerns = records.find((r) => r.observation?.outcome === 'coach')
  if (concerns) return recommend({ skill: concerns.skill, outcome: 'coach', errors: 0, passed: false })
  const confirmed =
    active.observation?.outcome === 'seen'
      ? active
      : records.find((r) => r.observation?.outcome === 'seen')
  if (confirmed) return recommend({ skill: confirmed.skill, outcome: 'seen', errors: 0, passed: true })
  if (misses && !active.passed)
    return recommend({ skill: focus, outcome: null, errors: misses, passed: false })
  // When a direct signal is absent, use the review due soonest, prioritising fragile recall.
  const due = memory
    .filter((m) => m.dueIn !== null && m.dueIn <= 1)
    .sort((a, b) => a.dueIn! - b.dueIn! || a.firstPass / a.sessions - b.firstPass / b.sessions)[0]
  if (due) {
    const fragile = due.firstPass * 3 < due.sessions * 2
    const wait = (due.daysAgo ?? 0) + 1
    return {
      skill: due.skill,
      format: fragile ? 'guided' : 'refresh',
      reason: fragile
        ? `You needed another try on ${due.sessions - due.firstPass} of your last ${due.sessions} practice days for this skill. Try two new cases with hints.`
        : `It’s been ${wait} ${wait === 1 ? 'shift' : 'shifts'} since you practised this skill. Check what you remember with a new guest.`,
    }
  }
  const weak = memory.find((m) => m.sessions >= 2 && m.firstPass * 2 < m.sessions)
  if (weak)
    return {
      skill: weak.skill,
      format: 'guided',
      reason:
        'This skill has taken several tries recently. Practise two different conversations with a hint each.',
    }
  const here = memory.find((m) => m.skill === focus)!
  if (here.sessions >= 3 && here.firstPass === here.sessions) {
    const next = memory
      .filter((m) => m.skill !== focus)
      .sort((a, b) => (b.daysAgo ?? 99) - (a.daysAgo ?? 99))[0]
    return {
      skill: next.skill,
      format: 'refresh',
      reason: `You answered on the first try on ${here.firstPass} practice days for “${skills[focus]}”. Switch skills for one short case.`,
    }
  }
  return recommend({
    skill: focus,
    outcome: active.observation?.outcome ?? null,
    errors: misses,
    passed: active.passed,
  })
}
const cues: Record<Skill, string> = {
  listen:
    'Listen for one detail the guest shares. Does the advisor use it to ask a relevant question or give them space?',
  pair: 'Does the advisor explain why the pairing fits this guest and offer a comparison with the original?',
  sample:
    'Does the advisor ask before a skin trial and give the guest a choice of paper, skin or a pause?',
  close:
    'Does the advisor confirm the exact choice or offer a useful next step if the guest leaves without buying?',
}
export function coaching(
  focus: Skill,
  records: RecordOfSkill[],
  memory: Recall[],
  misses: number,
): Prompt {
  const open = memory.filter((m) => !records.find((r) => r.skill === m.skill)?.observation)
  const observed = records.find((r) => r.observation && r.observation.outcome !== 'later')
  if (observed)
    return make(observed.skill, 0, 'Your observation is saved. You can also check another skill.')
  const postponedToday = records.find((r) => r.observation?.outcome === 'later')
  if (postponedToday)
    return make(postponedToday.skill, 0, 'Postponed for now. Revisit when there is time.')
  function make(skill: Skill, priority: number, reason: string) {
    return { skill, priority, reason, behaviour: cues[skill] }
  }
  // The most recent follow-up request takes precedence. Break same-shift ties with a retry.
  const pending = open
    .filter(
      (m) => (m.lastOutcome === 'coach' || m.lastOutcome === 'later') && (m.lastObserved ?? 99) <= 3,
    )
    .sort(
      (a, b) =>
        a.lastObserved! - b.lastObserved! ||
        Number(b.lastOutcome === 'coach') - Number(a.lastOutcome === 'coach'),
    )[0]
  if (pending?.lastOutcome === 'coach')
    return make(
      pending.skill,
      5,
      'The last observation called for another attempt. Look for a fresh opportunity today.',
    )
  if (pending)
    return make(
      pending.skill,
      4,
      'The last observation was postponed. Pick a quieter moment for the follow-up.',
    )
  if (open.some((m) => m.skill === focus)) {
    if (misses)
      return make(
        focus,
        3,
        'Today’s case took another try. Check how the advisor handles a similar request in person.',
      )
    if (records.find((r) => r.skill === focus)?.passed)
      return make(focus, 3, 'The lesson is complete. Look for the skill in a customer conversation.')
    return make(focus, 2, 'This is today’s assigned skill. Watch the next suitable interaction.')
  }
  return make(focus, 0, 'Select a different skill to observe if needed.')
}

import { randomInt } from 'node:crypto'
import { homeOf, type Boutique } from '../shared/model.ts'
import { identity, Problem } from './store.ts'

// This guards two high-impact demo operations. It does not authenticate individuals.
export type Codes = Record<Boutique | 'reset', string>
export function newCodes(): Codes {
  const set = new Set<string>()
  while (set.size < 4) set.add(String(randomInt(100000, 1000000)))
  const [lumiere, riva, nord, reset] = set
  return { lumiere, riva, nord, reset }
}
export function requireLocalCode(codes: Codes) {
  const failures = new Map<keyof Codes, { attempts: number; until: number }>()
  return (input: unknown) => {
    const who = identity(input)
    const action = (input as { action?: { type?: unknown; code?: unknown } }).action
    if (action?.type !== 'advance' && action?.type !== 'reset') return
    const reset = action.type === 'reset'
    if (who.role !== (reset ? 'office' : 'manager'))
      throw new Problem(403, 'This action belongs to another role.')
    const key = reset ? 'reset' : homeOf(who.person)
    const last = failures.get(key)
    const now = Date.now()
    const attempts = last && last.until > now ? last.attempts : 0
    if (attempts >= 5) throw new Problem(429, 'Too many incorrect codes. Wait one minute and try again.')
    if (typeof action.code !== 'string' || action.code !== codes[key]) {
      failures.set(key, { attempts: attempts + 1, until: now + 60000 })
      throw new Problem(403, 'Check the current code in the Terminal window running Next Shift.')
    }
    failures.delete(key)
  }
}

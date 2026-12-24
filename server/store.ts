import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { readFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import {
  people,
  results,
  roles,
  skills,
  complete,
  skillKeys,
  boutiques,
  homeOf,
  teamAt,
  type Boutique,
  type Daily,
  type LocationReport,
  type RecordOfSkill,
} from '../shared/model.ts'
import type {
  Advisor,
  Change,
  Exercise,
  Feedback,
  Format,
  Identity,
  Lane,
  Observation,
  Person,
  Receipt,
  Reply,
  Role,
  Skill,
  State,
  Stats,
} from '../shared/model.ts'
import { practiceTitles } from './lessons.ts'
import { scenario } from './scenarios.ts'
import { coaching, memory, planFor, type EvidenceDay } from './coaching.ts'
import { seed, startDay, shiftDate } from './seed.ts'

export class Problem extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}
function check(condition: unknown, message = 'Invalid request.'): asserts condition {
  if (!condition) throw new Problem(400, message)
}
function record(value: unknown): asserts value is Record<string, unknown> {
  check(value && typeof value === 'object' && !Array.isArray(value))
}
function allowed<T extends string>(value: unknown, keys: Record<T, unknown>): T {
  check(typeof value === 'string' && Object.hasOwn(keys, value))
  return value as T
}
function amount(value: unknown, max = 100_000_000): number {
  check(
    typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= max,
    'Enter a positive amount within the allowed range.',
  )
  return value
}
function note(value: unknown, required = true) {
  check(
    typeof value === 'string' && value.trim().length <= 400 && (!required || value.trim()),
    'Enter up to 400 characters.',
  )
  return value.trim()
}
export function identity(input: unknown): Identity {
  record(input)
  const role = allowed(input.role, roles)
  const actor = people.find((p) => p.id === input.person)
  check(actor, 'Select an advisor.')
  return { role, person: actor.id }
}
type Shift = {
  day: number
  person: Person
  focus: Skill
  personal_skill: Skill
  format: Format
  reason: string
  reflection: string
}
type Clock = { day: number; date: string; revision: number }

export class Store {
  private db: DatabaseSync
  constructor(file: string) {
    if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
    this.db = new DatabaseSync(file)
    this.db.exec(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'))
    this.atomic(() => {
      if (!this.one('SELECT 1 FROM control')) {
        this.run('INSERT INTO control VALUES (1,2,1)')
        seed(this.db)
      } else if (!this.one('SELECT 1 FROM locations')) {
        seed(this.db, true)
        this.run('UPDATE control SET revision=revision+1')
      }
    })
  }

  close() {
    this.db.close()
  }
  get revision() {
    return this.clock().revision
  }

  private atomic<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const value = fn()
      this.db.exec('COMMIT')
      return value
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
  }
  private run(sql: string, ...params: SQLInputValue[]) {
    this.db.prepare(sql).run(...params)
  }
  private one<T>(sql: string, ...params: SQLInputValue[]) {
    return this.db.prepare(sql).get(...params) as T | undefined
  }
  private all<T>(sql: string, ...params: SQLInputValue[]) {
    return this.db.prepare(sql).all(...params) as T[]
  }
  private clock(shop: Boutique = 'lumiere') {
    return this.one<Clock>(
      'SELECT l.current_day AS day,date,revision FROM locations l JOIN days d ON d.id=l.current_day CROSS JOIN control WHERE l.shop=?',
      shop,
    )!
  }
  private shift(day: number, person: Person) {
    const row = this.one<Shift>('SELECT * FROM shifts WHERE day=? AND person=?', day, person)
    if (!row) throw new Problem(404, 'Shift not found.')
    return row
  }
  private records(s: Shift): RecordOfSkill[] {
    const drills = this.all<{ skill: Skill; completed: number }>(
      "SELECT skill,completed FROM exercises WHERE day=? AND person=? AND lane='focus'",
      s.day,
      s.person,
    )
    const notes = this.all<Observation & { skill: Skill }>(
      'SELECT skill,outcome,comment,created FROM latest_observation WHERE day=? AND person=?',
      s.day,
      s.person,
    )
    return skillKeys
      .map((skill) => {
        const e = drills.find((d) => d.skill === skill)
        return {
          skill,
          started: !!e,
          passed: !!e?.completed,
          observation: notes.find((n) => n.skill === skill) ?? null,
        }
      })
      .filter((r) => r.skill === s.focus || r.started || r.observation)
  }
  private recall(s: Shift) {
    const rows = this.all<EvidenceDay>(
      `SELECT day,skill,max(completed) completed,sum(mistakes) mistakes,max(outcome) outcome FROM (
     SELECT day,skill,CASE WHEN e.lane='personal' AND s.format='guided' THEN e.completed=2 ELSE e.completed>=1 END completed,e.mistakes,NULL outcome
     FROM exercises e JOIN shifts s USING(day,person) WHERE person=? AND day BETWEEN ? AND ?
     UNION ALL
     SELECT day,skill,0,0,outcome FROM latest_observation WHERE person=? AND day BETWEEN ? AND ?
    ) GROUP BY day,skill`,
      s.person,
      s.day - 27,
      s.day,
      s.person,
      s.day - 27,
      s.day,
    )
    return memory(s.day, rows)
  }
  private variant(s: Shift, lane: Lane) {
    const skill = lane === 'focus' ? s.focus : s.personal_skill
    const previous = this.one<{ day: number; variant: number }>(
      'SELECT day,variant FROM decks WHERE day<=? AND person=? AND lane=? AND skill=? ORDER BY day DESC LIMIT 1',
      s.day,
      s.person,
      lane,
      skill,
    )
    if (previous) return previous.variant + Number(previous.day !== s.day)
    return lane === 'personal' && s.format === 'stretch' ? 1 : 0
  }
  private metrics(s: Shift): Stats {
    const { sales, units, count } = this.one<{ sales: number; units: number; count: number }>(
      'SELECT coalesce(sum(cents),0) sales,coalesce(sum(units),0) units,count(*) count FROM receipts WHERE day=? AND person=?',
      s.day,
      s.person,
    )!
    const { target } = this.one<{ target: number }>(
      'SELECT target FROM targets WHERE day=? AND person=? ORDER BY id DESC LIMIT 1',
      s.day,
      s.person,
    )!
    return {
      id: s.person,
      name: people.find((p) => p.id === s.person)!.name,
      sales,
      units,
      count,
      target,
    }
  }
  private exercise(s: Shift, lane: Lane): Exercise {
    const personal = lane === 'personal'
    const skill = personal ? s.personal_skill : s.focus
    const format = personal ? s.format : 'lesson'
    const progress = this.one<{ completed: number; mistakes: number }>(
      'SELECT completed,mistakes FROM exercises WHERE day=? AND person=? AND lane=? AND skill=?',
      s.day,
      s.person,
      lane,
      skill,
    )
    const { completed = 0, mistakes = 0 } = progress ?? {}
    const { title, cards, intro, example } = scenario(skill, format, this.variant(s, lane))
    const card = cards[completed]
    const names = { lesson: title, ...practiceTitles }
    return {
      lane,
      skill,
      format,
      title: names[format],
      intro,
      example,
      completed,
      mistakes,
      seconds: { lesson: 90, guided: 90, stretch: 30, refresh: 45 }[format],
      reason: personal ? s.reason : 'Your manager chose this skill for your shift.',
      started: !!progress,
      total: cards.length,
      question: card
        ? {
            prompt: card.prompt,
            options: card.options,
            hint: format === 'guided' ? card.hint : undefined,
          }
        : null,
    }
  }
  private advisor(s: Shift): Advisor {
    const records = this.records(s)
    const observation = records.find((r) => r.skill === s.focus)!.observation
    const focus = this.exercise(s, 'focus')
    const recall = this.recall(s)
    const plan = planFor(s.focus, records, recall, focus.mistakes)
    return {
      ...this.metrics(s),
      focus: s.focus,
      reflection: s.reflection,
      observation,
      records,
      recall,
      prompt: coaching(s.focus, records, recall, focus.mistakes),
      nextPractice: practiceTitles[plan.format],
      tomorrow: { skill: plan.skill, reason: plan.reason },
      receipts: this.all<Receipt>(
        'SELECT id,cents,units,created FROM receipts WHERE day=? AND person=? ORDER BY id DESC',
        s.day,
        s.person,
      ),
      exercises: { focus, personal: this.exercise(s, 'personal') },
    }
  }

  private report(shop: Boutique): LocationReport {
    const rows = this.all<Daily>(
      `
      WITH feedback AS (SELECT day,count(*) ratings,sum(value) ratingSum FROM ratings WHERE shop=? GROUP BY day)
      SELECT d.date,count(*) headcount,sum(a.sales) sales,sum(a.units) units,sum(a.tickets) count,
        sum(a.target) target,sum(a.lesson) lessons,sum(a.practice) practice,sum(a.checks>0) observations,
        sum(a.checks) checks,sum(a.demonstrated) demonstrated,
        coalesce(f.ratings,0) ratings,coalesce(f.ratingSum,0) ratingSum
      FROM shift_summary a JOIN days d ON d.id=a.day
      JOIN locations l ON l.shop=a.shop LEFT JOIN feedback f ON f.day=a.day
      WHERE a.shop=? AND a.day BETWEEN l.current_day-28 AND l.current_day
      GROUP BY a.day ORDER BY a.day DESC`,
      shop,
      shop,
    )
    return { shop, live: rows[0], past: rows.slice(1).reverse() }
  }

  state(who: Identity): State {
    const { role, person } = who
    const shop = homeOf(person)
    const clock = this.clock(shop)
    const guest = this.one<{ ratings: number; ratingSum: number }>(
      'SELECT count(*) ratings,coalesce(sum(value),0) ratingSum FROM ratings WHERE day=? AND shop=?',
      clock.day,
      shop,
    )!
    const base = { ...clock, shop, guest }
    const rows = teamAt(shop)
      .filter((p) => role !== 'advisor' || p.id === person)
      .map((p) => this.shift(clock.day, p.id))
    if (role === 'office') {
      const network = boutiques.map((b) => this.report(b.id))
      const { lessons, practice, observations } = network.find((r) => r.shop === shop)!.live
      return {
        ...base,
        role,
        staff: rows.map((s) => this.metrics(s)),
        network,
        activity: { lessons, practice, observations },
        changes: this.all<Change>(
          `SELECT t.id,t.person,t.previous,t.target,t.reason,t.created
          FROM targets t JOIN members m ON m.person=t.person WHERE t.previous>0 AND t.day=? AND m.shop=? ORDER BY t.id DESC`,
          clock.day,
          shop,
        ),
      }
    }
    const history = this.all<Shift & { date: string }>(
      `SELECT s.*,d.date FROM shifts s JOIN days d ON d.id=s.day
       JOIN members m ON m.person=s.person WHERE s.day < ? AND s.day>=? AND m.shop=? AND (?='manager' OR s.person=?) ORDER BY s.day DESC, s.person`,
      clock.day,
      clock.day - 7,
      shop,
      role,
      person,
    ).map((s) => {
      const records = this.records(s)
      const shown =
        records.find((r) => r.skill === s.focus && r.observation) ?? records.find((r) => r.observation)
      return {
        ...this.metrics(s),
        date: s.date,
        focus: s.focus,
        reflection: s.reflection,
        records,
        outcome: shown?.observation?.outcome ?? null,
        comment: shown?.observation?.comment ?? '',
        passed: records.some((r) => r.passed),
        extra: complete(this.exercise(s, 'personal')),
      }
    })
    return { ...base, role, staff: rows.map((s) => this.advisor(s)), history }
  }
  private advance(shop: Boutique) {
    const { day, date } = this.clock(shop)
    this.run('INSERT OR IGNORE INTO days VALUES(?,?)', day + 1, shiftDate(date, 1))
    for (const { id } of teamAt(shop)) {
      const a = this.advisor(this.shift(day, id))
      const plan = planFor(a.focus, a.records, a.recall, a.exercises.focus.mistakes)
      startDay(this.db, day + 1, id, a.focus, a.target, plan)
    }
    this.run('UPDATE locations SET current_day=? WHERE shop=?', day + 1, shop)
    if (shop === 'lumiere') this.run('UPDATE control SET current_day=?', day + 1)
  }

  // A revision check and every change share one transaction. Repeated requests cannot double-count.
  act(input: unknown): Reply {
    const who = identity(input)
    record(input)
    const op = input.action
    record(op)
    return this.atomic(() => {
      const { day, revision } = this.clock(homeOf(who.person))
      if (input.revision !== revision)
        throw new Problem(
          409,
          'The shift changed in another window. Review the latest data and try again.',
        )
      const { role, person } = who
      const requireRole = (r: Role) => {
        if (r !== role) throw new Problem(403, 'This action belongs to another role.')
      }
      const s = this.shift(day, person)
      let feedback: Feedback | undefined
      switch (op.type) {
        case 'sale':
          requireRole('advisor')
          this.run(
            'INSERT INTO receipts(day,person,cents,units) VALUES(?,?,?,?)',
            day,
            person,
            amount(op.cents),
            amount(op.units, 100),
          )
          break
        case 'reflect':
          requireRole('advisor')
          this.run('UPDATE shifts SET reflection=? WHERE day=? AND person=?', note(op.text), day, person)
          break
        case 'focus':
          requireRole('manager')
          this.run(
            'UPDATE shifts SET focus=? WHERE day=? AND person=?',
            allowed(op.skill, skills),
            day,
            person,
          )
          break
        case 'observe':
          requireRole('manager')
          this.run(
            'INSERT INTO observations(day,person,skill,outcome,comment) VALUES(?,?,?,?,?)',
            day,
            person,
            op.skill === undefined ? s.focus : allowed(op.skill, skills),
            allowed(op.outcome, results),
            note(op.comment, false),
          )
          break
        case 'rating':
          requireRole('manager')
          this.run(
            'INSERT INTO ratings(day,shop,value) VALUES(?,?,?)',
            day,
            homeOf(person),
            amount(op.value, 5),
          )
          break
        case 'target': {
          requireRole('office')
          const target = amount(op.cents)
          const previous = this.metrics(s).target
          check(previous !== target, 'Choose a different target.')
          this.run(
            'INSERT INTO targets(day,person,previous,target,reason) VALUES(?,?,?,?,?)',
            day,
            person,
            previous,
            target,
            note(op.reason),
          )
          break
        }
        case 'start':
        case 'answer': {
          requireRole('advisor')
          const lane = allowed(op.lane, { focus: true, personal: true })
          const e = this.exercise(s, lane)
          check(!complete(e), 'This exercise is complete.')
          if (op.type === 'start') {
            this.run(
              'INSERT OR IGNORE INTO decks VALUES(?,?,?,?,?)',
              day,
              person,
              lane,
              e.skill,
              this.variant(s, lane),
            )
            this.run(
              'INSERT OR IGNORE INTO exercises(day,person,lane,skill) VALUES(?,?,?,?)',
              day,
              person,
              lane,
              e.skill,
            )
            break
          }
          check(e.started && op.step === e.completed, 'Reopen this exercise before you answer.')
          const q = scenario(e.skill, e.format, this.variant(s, lane)).cards[e.completed]
          const choice = op.choice
          check(
            typeof choice === 'number' &&
              Number.isInteger(choice) &&
              choice >= 0 &&
              choice < q.options.length,
          )
          const correct = q.correct === choice
          this.run(
            `UPDATE exercises SET completed=completed+?, mistakes=mistakes+?
            WHERE day=? AND person=? AND lane=? AND skill=?`,
            Number(correct),
            Number(!correct),
            day,
            person,
            lane,
            e.skill,
          )
          feedback = { correct, text: correct ? q.explanation : q.hint }
          break
        }
        case 'advance':
          requireRole('manager')
          this.advance(homeOf(person))
          break
        case 'reset':
          requireRole('office')
          seed(this.db)
          break
        default:
          throw new Problem(400, 'Unknown action.')
      }
      this.run('UPDATE control SET revision=revision+1')
      return { state: this.state(who), feedback }
    })
  }
}

import type { DatabaseSync } from 'node:sqlite'
import { boutiques, teamAt, skillKeys, type Person, type Skill, type Outcome } from '../shared/model.ts'
import { recommend } from './lessons.ts'

export const shiftDate = (date: string, offset: number) => {
  const point = new Date(date + 'T12:00:00Z')
  point.setUTCDate(point.getUTCDate() + offset)
  return point.toISOString().slice(0, 10)
}
export function startDay(
  db: DatabaseSync,
  day: number,
  id: Person,
  focus: Skill,
  target: number,
  plan: ReturnType<typeof recommend>,
) {
  db.prepare('INSERT INTO shifts(day,person,focus,personal_skill,format,reason) VALUES(?,?,?,?,?,?)').run(
    day,
    id,
    focus,
    plan.skill,
    plan.format,
    plan.reason,
  )
  db.prepare(
    "INSERT INTO targets(day,person,previous,target,reason) VALUES(?,?,0,?,'Opening target')",
  ).run(day, id, target)
}

// All history is made from the same receipt, lesson, observation and rating records as live data.
// When upgrading a v1 file, its original team and history remain intact.
export function seed(db: DatabaseSync, upgrading = false) {
  let day = 2,
    date = new Date().toLocaleDateString('sv-SE')
  if (upgrading) {
    const last = db
      .prepare('SELECT current_day AS day,date FROM control JOIN days ON current_day=days.id')
      .get()!
    day = Number(last.day)
    date = String(last.date)
  } else {
    db.exec('DELETE FROM days;UPDATE control SET current_day=2')
  }
  const sale = db.prepare('INSERT INTO receipts(day,person,cents,units) VALUES(?,?,?,?)')
  const drill = db.prepare(
    'INSERT INTO exercises(day,person,lane,skill,completed,mistakes) VALUES(?,?,?,?,1,?)',
  )
  const observe = db.prepare(
    'INSERT INTO observations(day,person,skill,outcome,comment) VALUES(?,?,?,?,?)',
  )
  const rate = db.prepare('INSERT INTO ratings(shop,day,value) VALUES(?,?,?)')
  for (let age = 28; age >= 0; age--)
    db.prepare('INSERT OR IGNORE INTO days VALUES(?,?)').run(day - age, shiftDate(date, -age))
  for (const [i, shop] of boutiques.entries()) {
    db.prepare('INSERT INTO locations VALUES(?,?)').run(shop.id, day)
    for (const p of teamAt(shop.id)) db.prepare('INSERT INTO members VALUES(?,?)').run(p.id, shop.id)
    if (upgrading && i === 0) continue
    for (let age = 28; age >= 0; age--) {
      const d = day - age,
        seq = 28 - age
      if (age > 0)
        for (let k = 0; k < 4 + i; k++) {
          const rating =
            5 -
            ((seq * 3 + k * 2 + i) % 5 < (i === 1 && age > 7 ? 3 : 2) ? 1 : 0) -
            ((seq + k + i) % 6 === 0 ? 1 : 0)
          rate.run(shop.id, d, rating)
        }
      for (const [j, p] of teamAt(shop.id).entries()) {
        const id = p.id
        const target = [
          [48000, 48000, 60000],
          [54000, 42000, 47000],
          [40000, 43000, 41000],
        ][i][j]
        const current: Skill[][] = [
          ['listen', 'listen', 'sample'],
          ['pair', 'sample', 'close'],
          ['close', 'listen', 'pair'],
        ]
        const focus = age <= 1 ? current[i][j] : skillKeys[(seq + i + j) % 4]
        const outcomes: Outcome[][] = [
          ['coach', 'seen', 'later'],
          ['seen', 'coach', 'later'],
          ['later', 'seen', 'coach'],
        ]
        const plan = recommend({
          skill: focus,
          outcome: age === 0 ? outcomes[i][j] : null,
          errors: 0,
          passed: false,
        })
        startDay(db, d, id, focus, target, plan)
        if (age === 0 || (age === 1 && i === 0)) {
          if (i === 0) {
            if (age === 1) {
              // Keep the two comparable sales in a realistic full trading day.
              for (const price of j === 2 ? [95, 150, 175, 105, 80] : [110, 145, 95, 120])
                sale.run(d, id, price * 100, price > 135 ? 2 : 1)
            } else if (j < 2) sale.run(d, id, 12000, 1)
            else {
              sale.run(d, id, 21000, 2)
              sale.run(d, id, 9000, 1)
            }
          } else {
            sale.run(d, id, 100 * (72 + i * 17 + j * 24), 1 + ((i + j) % 2))
            if (j === 1) sale.run(d, id, 100 * (85 + i * 10), 1)
          }
          if (!age) continue
        } else {
          const receipts = 3 + ((seq + j * 2 + i) % 3)
          for (let k = 0; k < receipts; k++) {
            const value =
              75 + ((seq * 13 + k * 27 + j * 7) % 72) + [15, 8, -6][i] + (age <= 7 ? [8, -4, 11][i] : 0)
            sale.run(d, id, value * 100, 1 + Number((k + seq + j + i) % 3 === 0))
          }
        }
        if (age === 1 || (seq + j * 3 + i) % 10 < [8, 6, 7][i] + (age <= 7 ? 1 : 0))
          drill.run(d, id, 'focus', focus, Number(age > 1 && (seq + j + i) % 6 === 0))
        if (age > 1 && (seq + j * 2 + i) % 5 < 2) drill.run(d, id, 'personal', focus, 0)
        if (age === 1 || (seq + j + i) % 5 < 3) {
          const result =
            age === 1
              ? outcomes[i][j]
              : (seq * 3 + i + j) % 7 === 0
                ? 'later'
                : (seq + j * 2 + i) % 4 === 0
                  ? 'coach'
                  : 'seen'
          const comment =
            age === 1 && i === 0
              ? [
                  'The guest mentioned a shower routine. Try following that cue with a question.',
                  'The guest had a train to catch. Theo kept the visit quick and helpful.',
                  'No opportunity to observe during the rush.',
                ][j]
              : ''
          observe.run(d, id, focus, result, comment)
        }
      }
    }
  }
}

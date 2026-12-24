import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from '../server/store.ts'
import type { Action, Identity, Role, Person } from '../shared/model.ts'
import { createApp } from '../server/http.ts'

const maya = { role: 'advisor', person: 'maya' } as const
const office = { role: 'office', person: 'maya' } as const
function setup(t: TestContext) {
  const store = new Store(':memory:')
  t.after(() => store.close())
  function act(role: Role, action: Action, person: Person = 'maya') {
    return store.act({ revision: store.state(maya).revision, role, person, action })
  }
  function me(person: Person = 'maya') {
    const state = store.state({ role: 'advisor', person })
    if (state.role !== 'advisor') throw Error()
    return state.staff[0]
  }
  return { store, act, me }
}

test('Two identical sales produce different optional formats from direct observations', (t) => {
  const { me, act } = setup(t)
  assert.equal(me().sales, me('theo').sales)
  assert.equal(me().exercises.personal.format, 'guided')
  assert.equal(me('theo').exercises.personal.format, 'stretch')
  assert.equal(me('ines').exercises.personal.format, 'refresh')
  act('manager', { type: 'observe', outcome: 'seen', comment: 'Respected their time.' })
  act('manager', { type: 'observe', outcome: 'coach', comment: 'Ask a question.' }, 'theo')
  act('manager', { type: 'observe', outcome: 'later', comment: '' }, 'ines')
  act('manager', { type: 'advance' })
  assert.equal(me().exercises.personal.format, 'stretch')
  assert.equal(me('theo').exercises.personal.total, 2)
  assert.equal(me('ines').exercises.personal.format, 'refresh')
  assert.equal(me().count, 0)
  assert.equal(me().exercises.focus.started, false)
})
test('Target edits are audited, isolated and never rewrite sales', (t) => {
  const { store, me, act } = setup(t)
  const original = me()
  assert.equal(original.sales / original.target, 0.25)
  act('office', { type: 'target', cents: 60000, reason: 'Holiday change' })
  assert.equal(me().sales / me().target, 0.2)
  assert.deepEqual(me().receipts, original.receipts)
  assert.equal(me('theo').target, 48000)
  const state = store.state(office)
  assert.ok(state.role === 'office')
  assert.equal(state.changes[0].previous, 48000)
  assert.equal(state.changes[0].target, 60000)
  assert.equal('reflection' in state.staff[0], false)
  assert.equal(store.state({ ...maya, role: 'manager' }).staff[0].target, 60000)
})
test('Answers are checked on the server. Learning is separate from an observation', (t) => {
  const { me, act } = setup(t)
  const lane = 'focus'
  const answer = { type: 'answer', lane, step: 0, choice: 1 } as const
  assert.throws(() => act('advisor', answer))
  act('advisor', { type: 'start', lane })
  assert.equal(act('advisor', { ...answer, choice: 0 }).feedback?.correct, false)
  assert.equal(me().exercises.focus.completed, 0)
  assert.equal(act('advisor', answer).feedback?.correct, true)
  assert.equal(me().exercises.focus.question, null)
  assert.equal(me().observation, null)
  assert.throws(() => act('advisor', answer))
  act('advisor', { type: 'start', lane: 'personal' })
  act('advisor', { ...answer, lane: 'personal', choice: 0 })
  assert.equal(me().exercises.personal.completed, 1)
  act('advisor', { ...answer, lane: 'personal', choice: 1, step: 1 })
  assert.equal(me().exercises.personal.completed, 2)
})
test('Focus changes only the selected advisor. No quiz, note or observation leaks', (t) => {
  const { store, act, me } = setup(t)
  act('manager', { type: 'focus', skill: 'sample' })
  act('manager', { type: 'observe', outcome: 'coach', comment: 'Offer paper.' })
  act('advisor', { type: 'reflect', text: '  A guest asked for a strip. ' })
  assert.equal(me().focus, 'sample')
  assert.equal(me().exercises.personal.skill, 'listen')
  assert.equal(me('theo').focus, 'listen')
  assert.equal(me('theo').reflection, '')
  assert.equal(store.state(maya).staff.length, 1)
  act('manager', { type: 'advance' })
  assert.equal(me().exercises.personal.skill, 'sample')
  const mgr = store.state({ ...maya, role: 'manager' })
  assert.ok(mgr.role === 'manager')
  const history = mgr.history.find((h) => h.id === 'maya')!
  assert.equal(history.reflection, 'A guest asked for a strip.')
  assert.equal(history.comment, 'Offer paper.')
  assert.equal(history.passed, false)
})
test('A stale or invalid request cannot duplicate, corrupt or partially save a sale', (t) => {
  const { store, act, me } = setup(t)
  const old = store.state(maya).revision
  const sale = { type: 'sale', cents: 12999, units: 2 } as const
  act('advisor', sale)
  assert.throws(() => store.act({ ...maya, revision: old, action: sale }), /another window/)
  assert.throws(() => act('advisor', { ...sale, units: -1 }))
  assert.throws(() => act('advisor', { ...sale, cents: 10.5 }))
  assert.throws(() => act('manager', sale))
  assert.throws(() => act('advisor', { type: 'target', cents: 1, reason: 'x' }))
  assert.throws(() => act('advisor', { type: 'reflect', text: ' ' }))
  assert.equal(me().sales, 24999)
  assert.equal(me().units, 3)
  assert.equal(me().count, 2)
  assert.equal(store.state(maya).revision, old + 1)
  act('office', { type: 'reset' })
  assert.equal(me().count, 1)
  assert.equal(me().observation, null)
})
test('Closing and reopening the actual SQLite file preserves progress', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'nextshift-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'test.sqlite')
  const a = new Store(file)
  a.act({ ...maya, revision: 1, action: { type: 'start', lane: 'focus' } })
  const before = a.state(maya)
  a.close()
  const b = new Store(file)
  assert.deepEqual(b.state(maya), before)
  b.close()
})
test('HTTP API rejects malformed data and wrong roles and synchronises independent clients', async (t) => {
  const { store } = setup(t)
  const server = createApp(store)
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  t.after(() => server.close())
  const address = server.address()
  if (!address || typeof address === 'string') throw Error()
  const base = 'http://127.0.0.1:' + address.port
  const read = (who: Identity) => fetch(base + '/api/state?' + new URLSearchParams(who))
  const post = (payload: unknown) =>
    fetch(base + '/api/act', {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: { 'content-type': 'application/json' },
    })
  const data = await (await read(maya)).json()
  assert.equal(
    (await fetch(base + '/api/state?role=advisor&person=maya&since=' + data.revision)).status,
    204,
  )
  assert.equal(data.staff[0].exercises.focus.question.correct, undefined)
  const action = { type: 'target', cents: 60000, reason: 'New target' }
  assert.equal((await post({ revision: data.revision, ...maya, action })).status, 403)
  assert.equal((await post({ revision: data.revision, ...office, action })).status, 200)
  assert.equal((await (await read(maya)).json()).staff[0].target, 60000)
  assert.equal((await post({ revision: data.revision, ...office, action })).status, 409)
  assert.equal((await post(null)).status, 400)
  assert.equal((await fetch(base + '/api/state?role=x')).status, 400)
  assert.equal((await fetch(base + '/db/schema.sql')).status, 404)
})

test('A missed check gets support, but a direct observation takes precedence', (t) => {
  const { me, act } = setup(t)
  for (const person of ['maya', 'theo'] as const) {
    act('advisor', { type: 'start', lane: 'focus' }, person)
    act('advisor', { type: 'answer', lane: 'focus', choice: 0, step: 0 }, person)
    assert.equal(me(person).nextPractice, 'Guided practice')
  }
  act('manager', { type: 'observe', outcome: 'seen', comment: 'Good use of the time limit.' }, 'theo')
  assert.equal(me('theo').nextPractice, 'A harder call')
  const expected = [me().nextPractice, me('theo').nextPractice]
  act('manager', { type: 'advance' })
  assert.deepEqual([me().exercises.personal.title, me('theo').exercises.personal.title], expected)
  assert.ok(me().exercises.personal.question?.hint)
  assert.equal(me('theo').exercises.personal.question?.hint, undefined)
})

test('All four focus lessons can be completed and retain progress on reassignment', (t) => {
  const { me, act } = setup(t)
  for (const [skill, choice] of [
    ['listen', 1],
    ['pair', 2],
    ['sample', 0],
    ['close', 1],
  ] as const) {
    act('manager', { type: 'focus', skill })
    assert.equal(me().exercises.focus.started, false)
    act('advisor', { type: 'start', lane: 'focus' })
    assert.equal(
      act('advisor', { type: 'answer', lane: 'focus', choice, step: 0 }).feedback?.correct,
      true,
    )
    assert.equal(me().exercises.focus.question, null)
    assert.equal(me().exercises.personal.started, false)
  }
  act('manager', { type: 'focus', skill: 'listen' })
  assert.equal(me().exercises.focus.completed, 1)
  assert.equal(me().observation, null)
})

test('Team totals keep observations separate from training and exclude notes', (t) => {
  const { store, act } = setup(t)
  const officeSummary = () => {
    const data = store.state(office)
    assert.ok(data.role === 'office')
    assert.ok(!JSON.stringify(data).includes('Private discussion'))
    return data.activity
  }
  act('advisor', { type: 'reflect', text: 'Private discussion' })
  act('manager', { type: 'observe', outcome: 'later', comment: 'Private discussion' })
  act('advisor', { type: 'start', lane: 'focus' })
  act('advisor', { type: 'answer', lane: 'focus', choice: 1, step: 0 })
  assert.deepEqual(officeSummary(), { lessons: 1, observations: 0, practice: 0 })
  act('manager', { type: 'observe', outcome: 'coach', comment: 'Private discussion' })
  act('manager', { type: 'observe', outcome: 'seen', comment: 'Private discussion' })
  act('advisor', { type: 'start', lane: 'personal' }, 'theo')
  act('advisor', { type: 'answer', lane: 'personal', choice: 2, step: 0 }, 'theo')
  assert.deepEqual(officeSummary(), { lessons: 1, observations: 1, practice: 1 })
  act('manager', { type: 'advance' })
  assert.deepEqual(officeSummary(), { lessons: 0, observations: 0, practice: 0 })
})

test('Seven days of history, per-person isolation and goal carryover', (t) => {
  const { store, act, me } = setup(t)
  act('office', { type: 'target', cents: 72000, reason: 'Long shift' })
  for (let i = 0; i < 9; i++) act('manager', { type: 'advance' })
  assert.equal(me().target, 72000)
  assert.equal(me('theo').target, 48000)
  const current = store.state(maya)
  assert.ok(current.role === 'advisor')
  assert.equal(current.history.length, 7)
  assert.ok(current.history.every((r) => r.id === 'maya'))
  assert.equal(new Set(current.history.map((r) => r.date)).size, 7)
  const team = store.state({ ...maya, role: 'manager' })
  assert.ok(team.role === 'manager')
  assert.equal(team.history.length, 21)
})

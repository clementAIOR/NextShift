import test, { type TestContext } from 'node:test'
import assert from 'node:assert/strict'
import { Store } from '../server/store.ts'
import { scenario } from '../server/scenarios.ts'
import { memory, planFor } from '../server/coaching.ts'
import {
  attainment,
  doneCount,
  skillKeys,
  type Action,
  type Role,
  type Person,
  type Lane,
} from '../shared/model.ts'

function example(t: TestContext) {
  const shop = new Store(':memory:')
  t.after(() => shop.close())
  const act = (role: Role, action: Action, person: Person = 'maya') =>
    shop.act({ role, person, action, revision: shop.revision })
  const me = (person: Person = 'maya') => {
    const s = shop.state({ role: 'advisor', person })
    assert.ok(s.role === 'advisor')
    return s.staff[0]
  }
  const hq = (person: Person = 'maya') => {
    const s = shop.state({ role: 'office', person })
    assert.ok(s.role === 'office')
    return s
  }
  function finish(lane: Lane) {
    act('advisor', { type: 'start', lane })
    const prompts = []
    for (let step = 0; step < me().exercises[lane].total; step++) {
      const e = me().exercises[lane],
        prompt = e.question!.prompt
      const correct = Array.from(
        { length: 9 },
        (_, i) => scenario(e.skill, e.format, i).cards[step],
      ).find((q) => q.prompt === prompt && q.options[0] === e.question!.options[0])!
      assert.ok(correct)
      const r = act('advisor', { type: 'answer', lane, step, choice: correct.correct })
      assert.ok(r.feedback?.correct)
      prompts.push(prompt)
    }
    return prompts
  }
  return { shop, me, hq, act, finish }
}
test('A focus change preserves demonstrated work in the rollup, advisor routine and archived manager history', (t) => {
  const { shop, me, hq, act, finish } = example(t)
  finish('focus')
  finish('personal')
  act('advisor', { type: 'reflect', text: 'Test note' })
  act('manager', { type: 'observe', outcome: 'seen', comment: 'Private feedback' })
  act('manager', { type: 'focus', skill: 'pair' })
  assert.equal(doneCount(me()), 3)
  assert.equal(me().exercises.focus.started, false)
  assert.equal(me().observation, null)
  assert.deepEqual(hq().activity, { lessons: 1, practice: 1, observations: 1 })
  assert.equal(me().nextPractice, 'A harder call')
  assert.equal(me().tomorrow.skill, 'listen')
  finish('focus')
  act('manager', { type: 'observe', outcome: 'later', comment: '' })
  assert.deepEqual(hq().activity, { lessons: 1, practice: 1, observations: 1 })
  act('manager', { type: 'advance' })
  const s = shop.state({ role: 'manager', person: 'maya' })
  assert.ok(s.role === 'manager')
  const yesterday = s.history.find((h) => h.id === 'maya')!
  assert.equal(yesterday.records.length, 2)
  assert.ok(yesterday.records.every((r) => r.passed))
  assert.equal(
    yesterday.records.find((r) => r.skill === 'listen')?.observation?.comment,
    'Private feedback',
  )
  assert.equal(hq().network[0].past.at(-1)?.observations, 1)
  assert.equal(me().exercises.personal.skill, 'listen')
  assert.equal(me().focus, 'pair')
  assert.ok(!JSON.stringify(hq()).includes('Private feedback'))
})
test('Every day of seven successive successful shifts brings a new lesson and new practice on the same skill', (t) => {
  const { act, finish } = example(t)
  const questions = []
  for (let i = 0; i < 7; i++) {
    questions.push(...finish('focus'), ...finish('personal'))
    act('manager', { type: 'observe', outcome: 'seen', comment: '' })
    act('manager', { type: 'advance' })
  }
  assert.equal(questions.length, 15)
  assert.equal(new Set(questions).size, 15)
})
test('All four scenario banks have distinct prompts and valid marking with two decisions per guided session', () => {
  const prompts = new Set<string>()
  for (const s of skillKeys) {
    for (let i = 0; i < 8; i++) {
      const cases = [...scenario(s, 'guided', i).cards]
      if (i < 7) cases.push(...scenario(s, 'lesson', i).cards)
      else cases.pop()
      for (const q of cases) {
        assert.ok(q.options[q.correct] && q.explanation && q.hint)
        assert.equal(new Set(q.options).size, 3)
        prompts.add(q.prompt)
      }
    }
  }
  assert.equal(prompts.size, 88)
})
test('An identical current lesson can lead to different practice based on older recall and spacing', () => {
  const current = [{ skill: 'listen', started: false, passed: false, observation: null }] as const
  const prior = (misses: number) =>
    memory(10, [{ skill: 'pair', completed: 1, day: 10, mistakes: misses, outcome: null }])
  const ready = prior(0)
  assert.equal(ready.find((x) => x.skill === 'pair')?.dueIn, 3)
  assert.equal(planFor('listen', [...current], ready, 0).skill, 'listen')
  assert.equal(planFor('listen', [...current], prior(1), 0).skill, 'pair')
  assert.equal(planFor('listen', [...current], prior(1), 0).format, 'guided')
  const later = memory(12, [{ skill: 'pair', completed: 1, day: 10, mistakes: 0, outcome: null }])
  assert.equal(planFor('listen', [...current], later, 0).skill, 'pair')
})
test('Only managers advance their own boutique. Only head office resets all three', (t) => {
  const { shop, act, hq } = example(t)
  const rev = shop.revision
  for (const role of ['advisor', 'office'] as const)
    assert.throws(() => act(role, { type: 'advance' }), /another role/)
  for (const role of ['advisor', 'manager'] as const)
    assert.throws(() => act(role, { type: 'reset' }), /another role/)
  assert.equal(shop.revision, rev)
  const initial = hq('gio')
  assert.deepEqual(
    initial.staff.map((a) => a.id),
    ['gio', 'livia', 'adam'],
  )
  act('manager', { type: 'advance' })
  assert.equal(hq('gio').day, initial.day)
  assert.equal(hq().day, initial.day + 1)
  assert.deepEqual(hq('gio').staff, initial.staff)
  act('manager', { type: 'advance' }, 'gio')
  assert.equal(hq('gio').day, hq().day)
  act('office', { type: 'reset' })
  assert.equal(hq('gio').day, initial.day)
})
test('Ratings, sales and training are separate. Only closed data enters the completed window', (t) => {
  const { act, hq } = example(t)
  const before = hq().network
  assert.ok(before.every((x) => x.past.length === 28 && x.live.headcount === 3))
  assert.throws(() => act('advisor', { type: 'rating', value: 5 }))
  assert.throws(() => act('manager', { type: 'rating', value: 6 }))
  act('manager', { type: 'rating', value: 4 })
  act('manager', { type: 'rating', value: 5 })
  act('advisor', { type: 'sale', cents: 10010, units: 2 })
  const now = hq().network
  assert.deepEqual(now[0].past, before[0].past)
  assert.deepEqual(now.slice(1), before.slice(1))
  assert.equal(now[0].live.sales, 64010)
  assert.equal(now[0].live.ratings, 2)
  assert.equal(now[0].live.ratingSum, 9)
  act('manager', { type: 'advance' })
  assert.deepEqual(hq().network[0].past.at(-1), now[0].live)
})
test('A manager can observe a different behaviour without changing the assigned lesson', (t) => {
  const { act, me, hq } = example(t)
  act('manager', { type: 'observe', skill: 'sample', outcome: 'coach', comment: 'Let them choose.' })
  assert.equal(me().focus, 'listen')
  assert.equal(me().tomorrow.skill, 'sample')
  assert.equal(hq().activity.observations, 1)
  act('manager', { type: 'advance' })
  assert.equal(me().exercises.personal.skill, 'sample')
  assert.equal(me().prompt.skill, 'sample')
})
test('Progress never displays 100% while below target', () => {
  assert.equal(attainment({ sales: 59900, target: 60000 }), 99.8)
  assert.equal(attainment({ sales: 59999, target: 60000 }), 99.9)
  assert.equal(attainment({ sales: 60000, target: 60000 }), 100)
  assert.equal(attainment({ sales: 12000, target: 48000 }), 25)
  assert.equal(attainment({ sales: 75000, target: 60000 }), 125)
})

import { createApp } from '../server/http.ts'
import { newCodes } from '../server/access.ts'
import { value } from '../shared/report.ts'

test('The HTTP server checks the active boutique code, independently of the role switcher', async (t) => {
  const { shop, hq } = example(t)
  const codes = newCodes()
  assert.equal(new Set(Object.values(codes)).size, 4)
  const server = createApp(shop, codes)
  await new Promise<void>((ready) => server.listen(0, '127.0.0.1', ready))
  t.after(() => server.close())
  const address = server.address()
  if (!address || typeof address === 'string') throw Error()
  const send = async (role: Role, type: string, code?: string, person: Person = 'maya') => {
    const r = await fetch('http://127.0.0.1:' + address.port + '/api/act', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ person, role, action: { type, code }, revision: shop.revision }),
    })
    await r.text()
    return r.status
  }
  const initial = hq().day
  assert.equal(await send('advisor', 'advance', codes.lumiere), 403)
  assert.equal(await send('manager', 'advance'), 403)
  assert.equal(await send('manager', 'advance', codes.riva), 403)
  assert.equal(await send('manager', 'advance', codes.lumiere, 'gio'), 403)
  assert.equal(hq().day, initial)
  assert.equal(await send('manager', 'advance', codes.lumiere), 200)
  assert.equal(hq().day, initial + 1)
  assert.equal(hq('gio').day, initial)
  assert.equal(await send('office', 'reset', codes.lumiere), 403)
  assert.equal(await send('office', 'reset', codes.reset), 200)
  assert.equal(hq().day, initial)
  for (let i = 0; i < 5; i++) assert.equal(await send('manager', 'advance', 'invalid'), 403)
  assert.equal(await send('manager', 'advance', 'invalid'), 429)
})
test('Network reporting weights multi-day activity, samples and receipts and leaves missing values empty', (t) => {
  const { hq } = example(t)
  const r = hq().network[0].live
  assert.equal(value([r], 'rating'), null)
  assert.equal(value([r], 'observed'), 0)
  assert.equal(value([r], 'demonstrated'), null)
  assert.equal(value([], 'learning'), null)
  assert.equal(value([r, { ...r, sales: 10000, count: 1 }], 'average'), 12800)
  assert.equal(
    value(
      [
        { ...r, ratings: 1, ratingSum: 5 },
        { ...r, ratings: 3, ratingSum: 11 },
      ],
      'rating',
    ),
    4,
  )
  assert.equal(
    value(
      [
        { ...r, checks: 2, demonstrated: 2 },
        { ...r, checks: 3, demonstrated: 1 },
      ],
      'demonstrated',
    ),
    60,
  )
})

test('Seven different briefings per skill stay separate from optional coaching', () => {
  const titles = new Set<string>(),
    examples = new Set<string>(),
    intros = new Set<string>()
  for (const skill of skillKeys) {
    for (let i = 0; i < 7; i++) {
      const lesson = scenario(skill, 'lesson', i)
      const practice = scenario(skill, 'guided', i)
      assert.ok(practice.example && practice.intro)
      assert.notEqual(practice.example, lesson.example)
      assert.notEqual(practice.intro, lesson.intro)
      titles.add(lesson.title)
      examples.add(lesson.example)
      intros.add(lesson.intro)
    }
  }
  assert.equal(titles.size, 28)
  assert.equal(examples.size, 28)
  assert.equal(intros.size, 28)
})

test('A postponed observation is neutral, returns to the manager and never counts as demonstrated', (t) => {
  const { act, me, hq } = example(t)
  act('manager', { type: 'observe', skill: 'sample', outcome: 'later', comment: 'Busy moment' })
  assert.equal(me().prompt.priority, 0)
  assert.equal(hq().activity.observations, 0)
  assert.equal(hq().network[0].live.checks, 0)
  act('manager', { type: 'advance' })
  assert.equal(me().prompt.skill, 'sample')
  assert.match(me().prompt.reason, /postponed/)
  act('manager', { type: 'observe', skill: 'sample', outcome: 'seen', comment: 'Offered a strip.' })
  assert.equal(me().prompt.priority, 0)
  assert.equal(hq().network[0].live.demonstrated, 1)
  assert.equal(me().exercises.focus.started, false)
})

test('A paused case retains its exact wording and options after a temporary assignment change', (t) => {
  const { act, me } = example(t)
  for (let i = 0; i < 3; i++) {
    act('advisor', { type: 'start', lane: 'focus' })
    act('manager', { type: 'advance' })
  }
  act('advisor', { type: 'start', lane: 'focus' })
  const saved = me().exercises.focus
  assert.equal(saved.title, 'Translate a feeling')
  act('manager', { type: 'focus', skill: 'close' })
  assert.equal(me().exercises.focus.started, false)
  act('manager', { type: 'focus', skill: 'listen' })
  assert.deepEqual(me().exercises.focus, saved)
})

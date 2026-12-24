import { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  FastForward,
  History,
  RotateCcw,
  Store,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react'
import {
  people,
  boutiques,
  locationOf,
  teamAt,
  roles,
  type Action,
  type Advisor,
  type Identity,
  type Person,
  type Reply,
  type Role,
  type State,
} from '../shared/model.ts'
import { AdvisorHome, Lesson, Reflection } from './Advisor'
import { FinanceForm, Numbers } from './Team'
import { Manager, ManagerForm, RatingForm } from './Coach'
import { HistoryPanel, SkillPanel } from './Skills'
import { Office } from './Office'
import { Avatar, Modal, dateLabel, personName, type Overlay, type Controls } from './ui'
import './styles.css'
import './iteration.css'

const labels: Record<Overlay, string> = {
  shops: 'Switch boutique',
  skills: 'Skill review',
  rating: 'Guest experience',
  focus: 'Manager’s focus',
  personal: 'Personal practice',
  reflect: 'Closing note',
  sales: 'Log a sale',
  history: 'Shift history',
  observe: 'Record observation',
  selectFocus: 'Choose a focus',
  target: 'Edit sales target',
  switch: 'Switch advisor',
  advance: 'Start the next shift?',
  reset: 'Reset the demo?',
  help: 'Explore Next Shift',
}
const rolesOrder = Object.keys(roles) as Role[]
const icons = { advisor: UserRound, manager: UsersRound, office: Building2 }
const headings = { manager: 'Team coaching', office: 'Head office' }
const initialIdentity = (): Identity => {
  const role = sessionStorage.getItem('ns.role')
  const person = sessionStorage.getItem('ns.person')
  return {
    role: rolesOrder.find((r) => r === role) ?? 'advisor',
    person: people.find((p) => p.id === person)?.id ?? 'maya',
  }
}

function App() {
  const [who, switchUser] = useState<Identity>(initialIdentity)
  function change(next: Identity) {
    sessionStorage.setItem('ns.role', next.role)
    sessionStorage.setItem('ns.person', next.person)
    switchUser(next)
  }
  return <Workspace key={who.role + '-' + who.person} who={who} change={change} />
}

function canKeepDraft(before: State, after: State, person: Person, action: Action) {
  if (before.day !== after.day || before.date !== after.date || before.role !== after.role) return false
  if (action.type === 'target')
    return (
      before.staff.find((row) => row.id === person)?.target ===
      after.staff.find((row) => row.id === person)?.target
    )
  if (before.role === 'office' || after.role === 'office') return false
  const a = before.staff.find((row) => row.id === person)
  const b = after.staff.find((row) => row.id === person)
  if (!a || !b || a.focus !== b.focus) return false
  if (action.type === 'reflect') return a.reflection === b.reflection
  if (action.type === 'observe') {
    const skill = action.skill ?? a.focus
    return (
      a.records.find((r) => r.skill === skill)?.observation?.created ===
      b.records.find((r) => r.skill === skill)?.observation?.created
    )
  }
  if (action.type === 'sale') return a.count === b.count && a.sales === b.sales
  return action.type === 'focus'
}

function Workspace({ who, change }: { who: Identity; change: (next: Identity) => void }) {
  const [state, set] = useState<State | null>(null)
  const [overlay, open] = useState<{ view: Overlay; id: Person } | null>(null)
  const [message, tell] = useState('')
  const [error, fail] = useState('')
  const [offline, disconnect] = useState(false)
  const [busy, lock] = useState(false)
  const writing = useRef(false)
  const revision = useRef(0)
  const accept = useCallback((next: State) => {
    if (next.revision >= revision.current) {
      revision.current = next.revision
      set(next)
      disconnect(false)
    }
  }, [])
  const refresh = useCallback(
    async (signal?: AbortSignal): Promise<State | null> => {
      if (writing.current) return null
      try {
        const qs = new URLSearchParams({ ...who, since: String(revision.current) })
        const timeout = AbortSignal.timeout(6000)
        const res = await fetch('/api/state?' + qs, {
          cache: 'no-store',
          signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
        })
        if (!res.ok) throw Error()
        const latest: State | null = res.status === 204 ? null : await res.json()
        if (signal?.aborted) return null
        if (latest) accept(latest)
        disconnect(false)
        return latest
      } catch {
        if (!signal?.aborted) disconnect(true)
        return null
      }
    },
    [accept, who],
  )
  useEffect(() => {
    if (overlay) return
    const controller = new AbortController()
    const poll = () => void refresh(controller.signal)
    poll()
    const timer = setInterval(poll, 3000)
    window.addEventListener('focus', poll)
    return () => {
      controller.abort()
      clearInterval(timer)
      window.removeEventListener('focus', poll)
    }
  }, [refresh, overlay])
  useEffect(() => {
    if (!message) return
    const timeout = setTimeout(() => tell(''), 3500)
    return () => clearTimeout(timeout)
  }, [message])
  function close() {
    open(null)
    fail('')
  }
  function show(view: Overlay, id = who.person) {
    fail('')
    open({ view, id })
  }
  async function save(action: Action, person = who.person, notice?: string): Promise<Reply | null> {
    if (writing.current) return null
    lock(true)
    writing.current = true
    fail('')
    try {
      const request = await fetch('/api/act', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...who, person, action, revision: revision.current }),
        signal: AbortSignal.timeout(10000),
      })
      const data = await request.json()
      if (!request.ok) {
        if (request.status === 409) {
          writing.current = false
          const latest = await refresh()
          // Keep the form if an unrelated edit caused the conflict. Never replay a write automatically.
          if (latest && state && canKeepDraft(state, latest, person, action)) {
            fail('Another window changed the shift. Review your draft and save again when ready.')
            return null
          }
          open(null)
        }
        fail(data.error || 'The change was not saved.')
        return null
      }
      accept(data.state)
      if (notice) tell(notice)
      return data
    } catch {
      fail('Could not confirm the save. Reconnect and check your shift before retrying.')
      return null
    } finally {
      writing.current = false
      lock(false)
    }
  }
  if (!state)
    return (
      <main className="loading">
        <img src="/mark.svg" alt="" width="40" />
        {offline ? (
          <>
            <h2>Can’t reach the local server</h2>
            <button className="primary" onClick={() => void refresh()}>
              Retry
            </button>
          </>
        ) : (
          <p>Opening your shift…</p>
        )}
      </main>
    )
  const role = who.role
  const shop = locationOf(who.person)
  const name =
    role === 'advisor' ? personName(who.person) : role === 'manager' ? shop.manager : 'Oliver Wright'
  const c: Controls = {
    who,
    state,
    save,
    show,
    close,
    busy,
    select: (person) => {
      close()
      change({ ...who, person })
    },
  }
  const identity = (
    <>
      <Avatar name={name} />
      <b>{name}</b>
      {role === 'advisor' && <ChevronDown size={16} />}
    </>
  )
  const alert = error && (
    <div role="alert" className="alert">
      <span>{error}</span>
      <button className="icon-btn" onClick={() => fail('')} aria-label="Dismiss">
        <X size={17} />
      </button>
    </div>
  )
  return (
    <>
      <header className="header">
        <div className="shell bar">
          <div className="brand">
            <img src="/mark.svg" alt="" />
            Next Shift
          </div>
          <nav aria-label="Switch demo role">
            {rolesOrder.map((r) => {
              const Icon = icons[r]
              return (
                <button
                  className={r === role ? 'active' : ''}
                  key={r}
                  aria-pressed={r === role}
                  onClick={() => {
                    if (r !== role) change({ ...who, role: r })
                  }}
                >
                  <Icon size={17} />
                  {roles[r]}
                </button>
              )
            })}
          </nav>
          <div className="right">
            <button
              className="icon-btn help"
              aria-label="Demo guide"
              title="Demo guide"
              onClick={() => show('help')}
            >
              <CircleHelp size={21} />
            </button>
            {role === 'advisor' ? (
              <button
                className="account"
                onClick={() => show('switch')}
                aria-label={'Switch advisor, current advisor ' + name}
              >
                {identity}
              </button>
            ) : (
              <div className="account">{identity}</div>
            )}
          </div>
        </div>
      </header>
      <main className="shell">
        <div className="page-title">
          <div>
            {role !== 'office' && (
              <div className="context">
                <button
                  className="switch-shop"
                  onClick={() => show('shops')}
                  aria-label={'Switch boutique, current boutique ' + shop.name}
                >
                  <Store />
                  {shop.name}
                  <ChevronDown size={14} />
                </button>
                <i />
                <span>
                  <CalendarDays />
                  {dateLabel(state.date)}
                </span>
              </div>
            )}
            <h1>
              {role === 'advisor' ? (
                <>
                  Hello, {name.split(' ')[0]}
                  <em>.</em>
                </>
              ) : (
                headings[role]
              )}
            </h1>
          </div>
          <div className="inline tools">
            {role === 'advisor' && (
              <button className="text-btn" onClick={() => show('history')}>
                <History size={17} />
                Shift history
              </button>
            )}
            {role === 'manager' && (
              <button className="secondary" onClick={() => show('advance')}>
                <FastForward size={16} />
                Next shift
              </button>
            )}
          </div>
        </div>
        {offline && (
          <div className="alert" role="alert">
            Connection lost. Showing the last saved shift. Retrying…
          </div>
        )}
        {!overlay && alert}
        {state.role !== 'office' && <Numbers c={c} />}
        {state.role === 'office' ? (
          <Office c={c} data={state} />
        ) : state.role === 'manager' ? (
          <Manager c={c} team={state.staff} />
        ) : (
          <AdvisorHome a={state.staff[0]} c={c} />
        )}
        <footer>
          <span>
            Local demo <span>·</span> Fictional data
          </span>
          {role === 'office' && (
            <button className="text-btn" onClick={() => show('reset')}>
              <RotateCcw size={15} />
              Reset demo
            </button>
          )}
        </footer>
      </main>
      {overlay && (
        <Modal key={overlay.view} title={labels[overlay.view]} close={close} busy={busy}>
          {alert}
          <Panel view={overlay.view} id={overlay.id} c={c} />
        </Modal>
      )}
      {message && (
        <div className="toast" role="status">
          <Check size={18} />
          {message}
        </div>
      )}
    </>
  )
}

function Panel({ view, id, c }: { view: Overlay; id: Person; c: Controls }) {
  const [code, setCode] = useState('')
  const row = c.state.staff.find((s) => s.id === id)!
  const a = row as Advisor
  switch (view) {
    case 'focus':
    case 'personal':
      return <Lesson c={c} e={a.exercises[view]} />
    case 'reflect':
      return <Reflection c={c} a={a} />
    case 'selectFocus':
    case 'observe':
      return <ManagerForm c={c} a={a} changeFocus={view === 'selectFocus'} />
    case 'sales':
    case 'target':
      return <FinanceForm a={row} c={c} sales={view === 'sales'} />
    case 'history':
      return c.state.role !== 'office' ? <HistoryPanel c={c} history={c.state.history} /> : null
    case 'switch':
      return (
        <div className="flow">
          <p>Choose whose shift to explore. Each advisor has their own goals, lessons and notes.</p>
          <div className="choices">
            {teamAt(c.state.shop).map((x) => (
              <button
                key={x.id}
                className={'choice ' + (id === x.id ? 'selected' : '')}
                onClick={() => c.select(x.id)}
              >
                <Avatar name={x.name} />
                <b className="grow">{x.name}</b>
                {x.id === id && <Check size={18} />}
              </button>
            ))}
          </div>
        </div>
      )
    case 'shops':
      return (
        <div className="flow">
          <p>
            Each boutique has its own team, sales and shift calendar. Choose one to explore it in this
            tab.
          </p>
          <div className="choices">
            {boutiques.map((b) => (
              <button
                key={b.id}
                className={'choice ' + (b.id === c.state.shop ? 'selected' : '')}
                onClick={() => c.select(b.id === c.state.shop ? id : teamAt(b.id)[0].id)}
              >
                <span>
                  <Store size={18} />
                </span>
                <div className="stack grow">
                  <b>{b.name}</b>
                  <small>
                    {b.city} · {b.traffic}
                  </small>
                </div>
                {b.id === c.state.shop && <Check size={18} />}
              </button>
            ))}
          </div>
        </div>
      )
    case 'skills':
      return <SkillPanel a={a} />
    case 'rating':
      return <RatingForm c={c} />
    case 'help':
      return (
        <div className="flow guide">
          <h3>Same sale, different coaching</h3>
          <p>
            Two advisors at Atelier Lumière sold one €120 perfume each. One guest had a train to catch.
            The other hinted at a second product.
          </p>
          <ol>
            <li>
              <b>Advisor</b> · Compare Maya and Theo via the name menu. Review the reason under “For you”
              and try a lesson.
            </li>
            <li>
              <b>Manager</b> · Choose a team member. Follow the suggested observation or choose another
              skill. Save the feedback and see tomorrow’s plan.
            </li>
            <li>
              <b>Head office</b> · Compare the boutiques, explore trends or edit an individual target.
              Select a boutique card to open its team.
            </li>
            <li>
              <b>Manager</b> · Choose Next shift and enter the boutique code shown in Terminal. Look at
              the advisor’s new exercise and open Shift history to see what carried over.
            </li>
          </ol>
          <div className="notice">
            Local demo with fictional data. Use Head office to reset all three boutiques. Keep real
            employee and customer information out of this app.
          </div>
          <div className="actions">
            <button className="primary" onClick={c.close}>
              Got it
            </button>
          </div>
        </div>
      )
    case 'reset':
    case 'advance': {
      const reset = view === 'reset'
      return (
        <div className="flow">
          <p>
            {reset
              ? 'This permanently removes all changes, ratings, sales, coaching and notes in all three boutiques. It restores the original examples.'
              : `This closes the current day for ${locationOf(c.who.person).name} only. Sales start at zero. Each advisor keeps their target and assigned focus. Today’s observations and past practice shape their new exercise.`}
          </p>
          {!reset && (
            <div className="notice">
              Unfinished exercises will close. Every lesson and observation stays in shift history. The
              other boutiques will stay open.
            </div>
          )}
          <label>
            {reset ? 'Reset code' : locationOf(c.who.person).name + ' shift code'}
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              placeholder="6 digits"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
            />
            <small>
              Use the {reset ? 'reset' : 'boutique'} code shown in Terminal when you launched Next Shift.
              It changes when the server restarts.
            </small>
          </label>
          <div className="actions">
            <button className="secondary" onClick={c.close}>
              Cancel
            </button>
            <button
              className={reset ? 'primary danger' : 'primary'}
              disabled={c.busy || code.length !== 6}
              onClick={async () => {
                if (
                  await c.save(
                    { type: view, code },
                    c.who.person,
                    reset ? 'Demo restored' : 'Next shift opened',
                  )
                )
                  c.close()
              }}
            >
              {reset ? 'Reset all demo data' : 'Start next shift'}
            </button>
          </div>
        </div>
      )
    }
  }
}

createRoot(document.getElementById('root')!).render(<App />)

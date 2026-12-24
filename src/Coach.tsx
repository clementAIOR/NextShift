import { useState } from 'react'
import {
  Check,
  ChevronDown,
  ClipboardCheck,
  History,
  Pencil,
  Star,
  Users,
  MessageCircle,
  Sparkles,
  Eye,
  BookOpen,
} from 'lucide-react'
import {
  skills,
  skillKeys,
  results,
  doneCount,
  complete,
  type Advisor,
  type Outcome,
  type Skill,
} from '../shared/model.ts'
import { Avatar, Status, average, items, money, percent, type Controls } from './ui'
import { RecordList, ReviewButton } from './Skills'

function outcomeFor(a: Advisor) {
  const direct = a.records.find((r) => r.observation && r.observation.outcome !== 'later')
  return (direct ?? a.records.find((r) => r.observation))?.observation?.outcome
}
export function Manager({ c, team }: { c: Controls; team: Advisor[] }) {
  const a = team.find((row) => row.id === c.who.person)!
  const recommended = team
    .filter((x) => x.prompt.priority > 0)
    .sort((a, b) => b.prompt.priority - a.prompt.priority)[0]
  const { guest } = c.state
  const latest = a.records.find((r) => r.skill === a.prompt.skill)?.observation
  return (
    <>
      <section className="coaching-now card" aria-label="Coaching assistant">
        <div className="assist-avatar">
          <Eye size={26} />
        </div>
        <div className="grow">
          <div className="eyebrow">Coaching assistant</div>
          <h2>
            {a.name.split(' ')[0]} <span>·</span> {skills[a.prompt.skill]}
          </h2>
          <p>{a.prompt.behaviour}</p>
          <p className="why">{a.prompt.reason}</p>
        </div>
        <div className="observe-actions">
          <button className="primary" onClick={() => c.show('observe', a.id)}>
            <ClipboardCheck size={18} />
            {latest ? 'Update observation' : 'Record observation'}
          </button>
          {recommended && recommended.id !== a.id ? (
            <button className="soft" onClick={() => c.select(recommended.id)}>
              Suggested next · {recommended.name.split(' ')[0]}
            </button>
          ) : (
            <span className="subtle">{recommended ? 'Suggested first' : 'Team reviewed for now'}</span>
          )}
        </div>
      </section>
      <div className="manager-grid">
        <div className="side-stack">
          <section className="card team">
            <div className="spread">
              <h2>Today’s team</h2>
              <Users size={20} />
            </div>
            {team.map((x) => (
              <button
                key={x.id}
                className={'person ' + (x.id === a.id ? 'current' : '')}
                onClick={() => c.select(x.id)}
                aria-pressed={x.id === a.id}
              >
                <Avatar name={x.name} />
                <span className="stack grow">
                  <b>{x.name}</b>
                  <span className="subtle">
                    {doneCount(x)}/3 steps · {percent(x)}% of target
                  </span>
                  <Status outcome={outcomeFor(x)} />
                </span>
              </button>
            ))}
          </section>
          <section className="card guest">
            <h3 className="inline">
              <Star size={18} />
              Guest experience
            </h3>
            <p>
              {guest.ratings
                ? (guest.ratingSum / guest.ratings).toFixed(1) +
                  ' / 5 · ' +
                  guest.ratings +
                  (guest.ratings === 1 ? ' rating' : ' ratings')
                : 'No ratings this shift'}
            </p>
            <button className="secondary" onClick={() => c.show('rating')}>
              Add guest rating
            </button>
          </section>
        </div>
        <section className="card coach">
          <div className="spread wrap">
            <div className="inline">
              <Avatar name={a.name} />
              <h2>{a.name}</h2>
            </div>
            <div className="inline wrap">
              <ReviewButton c={c} id={a.id} />
              <button className="secondary" onClick={() => c.show('history')}>
                <History size={17} />
                History
              </button>
            </div>
          </div>
          <div className="small-stats">
            <div>
              <span>Sales / target</span>
              <b>
                {money(a.sales)} / {money(a.target)}
              </b>
            </div>
            <div>
              <span>Average sale</span>
              <b>{average(a)}</b>
            </div>
            <div>
              <span>Items per sale</span>
              <b>{items(a)}</b>
            </div>
          </div>
          <div className="callout spread wrap">
            <div className="stack">
              <span className="eyebrow">Assigned lesson</span>
              <h3>{skills[a.focus]}</h3>
            </div>
            <button className="secondary" onClick={() => c.show('selectFocus')}>
              <Pencil size={16} />
              Change focus
            </button>
          </div>
          <div className="block">
            <h3>
              <Sparkles />
              Next shift · {a.nextPractice}
            </h3>
            <p>
              <b>{skills[a.tomorrow.skill]}</b> · {a.tomorrow.reason}
            </p>
          </div>
          <div className="block">
            <h3>
              <BookOpen />
              Today’s work
            </h3>
            <RecordList rows={a.records} />
            <p>
              {complete(a.exercises.personal)
                ? 'Optional practice complete'
                : 'Optional practice available'}
            </p>
          </div>
          <div className="block">
            <h3>
              <MessageCircle />
              Closing note
            </h3>
            <p className="long">{a.reflection || 'No note from this advisor yet.'}</p>
          </div>
        </section>
      </div>
    </>
  )
}
export function ManagerForm({ c, a, changeFocus }: { c: Controls; a: Advisor; changeFocus: boolean }) {
  const [skill, setSkill] = useState<Skill>(changeFocus ? a.focus : a.prompt.skill)
  const original = a.records.find((r) => r.skill === skill)?.observation
  const [outcome, setOutcome] = useState<Outcome | ''>(original?.outcome ?? '')
  const [comment, setComment] = useState(original?.comment ?? '')
  function choose(k: Skill) {
    const old = a.records.find((r) => r.skill === k)?.observation
    setSkill(k)
    setComment(old?.comment ?? '')
    setOutcome(old?.outcome ?? '')
  }
  if (changeFocus)
    return (
      <form
        className="flow"
        onSubmit={async (e) => {
          e.preventDefault()
          if (await c.save({ type: 'focus', skill }, a.id, 'Focus updated for ' + a.name)) c.close()
        }}
      >
        <p>
          Choose a focus for {a.name}. Previous work and feedback stay in today’s record. Personal
          practice stays separate.
        </p>
        <div className="choices">
          {skillKeys.map((k) => (
            <button
              key={k}
              type="button"
              className={'choice ' + (skill === k ? 'selected' : '')}
              aria-pressed={skill === k}
              onClick={() => setSkill(k)}
            >
              <span>{skill === k ? <Check size={18} /> : <BookOpen size={16} />}</span>
              {skills[k]}
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="primary" disabled={skill === a.focus || c.busy}>
            Set focus
          </button>
        </div>
      </form>
    )
  const explanations = {
    seen: 'Offer a short challenge on this skill.',
    coach: 'Prioritise two guided decisions with hints.',
    later: 'Keep this open for a quieter moment. This is neutral.',
  }
  return (
    <form
      className="flow"
      onSubmit={async (e) => {
        e.preventDefault()
        if (
          outcome &&
          (await c.save(
            { type: 'observe', skill, outcome, comment },
            a.id,
            'Observation saved for ' + a.name,
          ))
        )
          c.close()
      }}
    >
      <label>
        Skill observed · {a.name}
        <div className="select-box">
          <select value={skill} onChange={(e) => choose(e.target.value as Skill)}>
            {skillKeys.map((k) => (
              <option key={k} value={k}>
                {skills[k]}
              </option>
            ))}
          </select>
          <ChevronDown size={18} />
        </div>
      </label>
      <p className="subtle">Record any skill independently of the assigned lesson.</p>
      <div className="choices">
        {(Object.keys(results) as Outcome[]).map((k) => (
          <button
            type="button"
            key={k}
            className={'choice ' + (outcome === k ? 'selected' : '')}
            aria-pressed={outcome === k}
            onClick={() => setOutcome(k)}
          >
            <span>{k === outcome ? <Check size={18} /> : <ClipboardCheck size={17} />}</span>
            <div className="stack">
              <b>{results[k]}</b>
              <small>{explanations[k]}</small>
            </div>
          </button>
        ))}
      </div>
      <label>
        Feedback for the advisor (optional)
        <textarea
          rows={2}
          maxLength={400}
          value={comment}
          placeholder="What did you notice?"
          onChange={(e) => setComment(e.target.value)}
        />
      </label>
      <div className="actions">
        <button className="primary" disabled={!outcome || c.busy}>
          Save observation
        </button>
      </div>
    </form>
  )
}
export function RatingForm({ c }: { c: Controls }) {
  const [value, choose] = useState(0)
  return (
    <div className="flow">
      <p>
        Record one guest’s rating of their visit. This anonymous score belongs to the boutique as a whole.
      </p>
      <div className="score-pick">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            aria-label={n + ' out of 5'}
            aria-pressed={value === n}
            onClick={() => choose(n)}
          >
            <Star size={24} fill={value >= n ? 'currentColor' : 'none'} />
            {n}
          </button>
        ))}
      </div>
      <div className="spread subtle">
        <span>Poor</span>
        <span>Excellent</span>
      </div>
      <div className="actions">
        <button
          className="primary"
          disabled={!value || c.busy}
          onClick={async () => {
            if (await c.save({ type: 'rating', value }, c.who.person, 'Rating recorded')) c.close()
          }}
        >
          Save rating
        </button>
      </div>
    </div>
  )
}

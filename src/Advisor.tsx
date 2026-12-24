import { useState } from 'react'
import {
  BookOpen,
  Play,
  Clock3,
  Lightbulb,
  Check,
  NotebookPen,
  Sparkles,
  MessagesSquare,
  RotateCcw,
  Pause,
  Target,
  X,
  ChevronRight,
} from 'lucide-react'
import {
  complete,
  doneCount,
  skills,
  type Advisor,
  type Exercise,
  type Feedback,
} from '../shared/model.ts'
import { duration, type Controls } from './ui'
import { RecordList, ReviewButton } from './Skills'
import { Bottle } from './Bottle'

const previews = {
  listen: 'Know when to suggest one more product and when to give a customer space.',
  pair: 'Use one detail from the conversation to offer a thoughtful fragrance pairing.',
  sample: 'Invite a customer to explore a scent and give them control of the experience.',
  close: 'Turn a thoughtful goodbye into an easy next step, even without a sale.',
}

export function AdvisorHome({ a, c }: { a: Advisor; c: Controls }) {
  const { focus: f, personal: p } = a.exercises
  const done = doneCount(a)
  const previouslyCompleted = a.records.some((r) => r.passed) && !complete(f)
  const steps = [
    {
      title: 'Read your briefing',
      detail: 'Manager’s focus',
      icon: BookOpen,
      checked: a.records.some((r) => r.started),
    },
    {
      title: 'Test your response',
      detail: 'One customer scenario',
      icon: MessagesSquare,
      checked: a.records.some((r) => r.passed),
    },
    {
      title: 'Leave a closing note',
      detail: 'Share with your manager',
      icon: NotebookPen,
      checked: !!a.reflection,
    },
  ]
  return (
    <>
      <div className="advisor-grid">
        <section className="hero">
          <Bottle />
          <div className="hero-copy">
            <div className="eyebrow hero-tag">
              <Target size={17} />
              Manager’s focus
            </div>
            <h2>{f.title}</h2>
            <p>
              {previouslyCompleted
                ? 'Your earlier lesson is saved. Your manager has chosen another skill for this shift.'
                : previews[a.focus]}
            </p>
            <div className="inline">
              <button className="primary" onClick={() => c.show('focus')}>
                {complete(f) ? <Check size={18} /> : <Play size={16} fill="currentColor" />}
                {complete(f) ? 'Review lesson' : f.started ? 'Resume lesson' : 'Start lesson'}
              </button>
              <span className="subtle time">
                <Clock3 size={15} />
                {duration(f.seconds)}
              </span>
            </div>
          </div>
        </section>
        <section className="card routine">
          <div className="spread">
            <h2>Shift routine</h2>
            <div className="completion">{done} of 3</div>
          </div>
          {steps.map(({ icon: Icon, checked, title, detail }, i) => (
            <button
              className={'routine-item ' + (checked ? 'checked' : '')}
              key={title}
              onClick={() => c.show(i === 2 ? 'reflect' : 'focus')}
            >
              <span className="step-icon">{checked ? <Check /> : <Icon />}</span>
              <span className="stack">
                <b>{title}</b>
                <span className="subtle">
                  {checked
                    ? i === 2
                      ? 'Shared with manager'
                      : previouslyCompleted
                        ? 'Earlier focus completed'
                        : 'Completed'
                    : detail}
                </span>
              </span>
              <ChevronRight size={17} />
            </button>
          ))}
        </section>
      </div>
      <section className="card extra">
        <div className="spark">
          <Sparkles />
        </div>
        <div className="grow">
          <div className="inline">
            <span className="eyebrow">For you</span>
            <span className="mini">{complete(p) ? 'Completed' : 'Optional'}</span>
          </div>
          <h3>
            {p.title} <span>·</span> {skills[p.skill]}
          </h3>
          <p>{p.reason}</p>
        </div>
        <div className="inline extra-action">
          <span className="subtle time">
            <Clock3 size={15} />
            {duration(p.seconds)}
          </span>
          <button className="secondary" onClick={() => c.show('personal')}>
            {complete(p) ? 'Review' : p.started ? 'Resume practice' : 'Try practice'}
          </button>
        </div>
      </section>
      <section className="card received">
        <div className="spread wrap">
          <h3>Today’s coaching</h3>
          <ReviewButton c={c} id={a.id} />
        </div>
        {a.records.length > 1 || a.records.some((r) => r.observation) ? (
          <RecordList rows={a.records} />
        ) : (
          <p>Feedback from your manager will appear here.</p>
        )}
        <p className="plan-line">
          Next shift · {a.nextPractice} · {skills[a.tomorrow.skill]}
        </p>
      </section>
    </>
  )
}

export function Lesson({ e, c }: { e: Exercise; c: Controls }) {
  const [choice, setChoice] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [intro, setIntro] = useState(!e.started)
  const personal = e.lane === 'personal'
  const question = e.question
  async function start() {
    if (!e.started && !(await c.save({ type: 'start', lane: e.lane }))) return
    setIntro(false)
  }
  async function answer() {
    if (choice === null) return
    const result = await c.save({ type: 'answer', lane: e.lane, step: e.completed, choice })
    if (result?.feedback) setFeedback(result.feedback)
  }
  const reset = () => {
    setFeedback(null)
    setChoice(null)
  }
  return (
    <div className="flow lesson">
      <div className="lesson-meta">
        <span className="eyebrow">{skills[e.skill]}</span>
        <span className="subtle">
          {personal ? 'Optional' : 'Manager’s focus'} · {duration(e.seconds)}
        </span>
      </div>
      {intro || (complete(e) && !feedback) ? (
        <>
          {complete(e) && (
            <div className="success notice">
              <Check size={18} />
              Exercise completed. You can review the briefing below.
            </div>
          )}
          <h3>{personal ? e.title : 'On the shop floor'}</h3>
          <p>{e.intro}</p>
          <blockquote>{e.example}</blockquote>
          {personal && (
            <p className="hint">
              <Sparkles size={19} />
              {e.reason}
            </p>
          )}
          <div className="actions">
            {complete(e) ? (
              <button className="primary" onClick={c.close}>
                Done
              </button>
            ) : (
              <button className="primary" disabled={c.busy} onClick={start}>
                {e.started ? 'Back to practice' : 'Practise now'}
              </button>
            )}
          </div>
        </>
      ) : feedback ? (
        <>
          <div className={'feedback ' + (feedback.correct ? 'yes' : 'again')}>
            {feedback.correct ? <Check /> : <RotateCcw />}
          </div>
          <h3>
            {feedback.correct ? (complete(e) ? 'Lesson complete' : 'Good call') : 'Try that one again'}
          </h3>
          <p aria-live="polite">{feedback.text}</p>
          {complete(e) && (
            <div className="notice">
              Your practice is saved. Your manager can observe the skill separately during a customer
              conversation.
            </div>
          )}
          <div className="actions">
            <button className="primary" onClick={complete(e) ? c.close : reset}>
              {complete(e) ? 'Back to shift' : feedback.correct ? 'Next decision' : 'Try again'}
            </button>
          </div>
        </>
      ) : (
        question && (
          <>
            <div className="spread wrap">
              <p className="subtle">
                Decision {e.completed + 1} of {e.total}
              </p>
              <button className="text-btn" onClick={() => setIntro(true)}>
                <BookOpen size={16} />
                Read briefing
              </button>
            </div>
            <h3>{question.prompt}</h3>
            {question.hint && (
              <p className="hint">
                <Lightbulb size={18} />
                {question.hint}
              </p>
            )}
            <div className="choices">
              {question.options.map((o, i) => (
                <button
                  className={'choice ' + (choice === i ? 'selected' : '')}
                  key={o}
                  aria-pressed={choice === i}
                  onClick={() => setChoice(i)}
                >
                  <span>{String.fromCharCode(i + 65)}</span>
                  {o}
                </button>
              ))}
            </div>
            <div className="actions spread">
              <button className="text-btn" onClick={c.close}>
                <Pause size={16} />
                Pause
              </button>
              <button className="primary" disabled={choice === null || c.busy} onClick={answer}>
                Check answer
              </button>
            </div>
          </>
        )
      )}
    </div>
  )
}

export function Reflection({ a, c }: { a: Advisor; c: Controls }) {
  const [text, set] = useState(a.reflection)
  return (
    <form
      className="flow"
      onSubmit={async (e) => {
        e.preventDefault()
        if (await c.save({ type: 'reflect', text }, a.id, 'Closing note saved')) c.close()
      }}
    >
      <label>
        What worked today? Where would you like help?
        <textarea
          rows={5}
          required
          maxLength={400}
          value={text}
          onChange={(e) => set(e.target.value)}
          placeholder="I noticed a customer was in a hurry, so I…"
        />
      </label>
      <div className="spread subtle">
        <span>Visible to your manager</span>
        <span>{text.length}/400</span>
      </div>
      <div className="actions">
        <button type="button" className="text-btn" onClick={c.close}>
          <X size={16} />
          Cancel
        </button>
        <button className="primary" disabled={!text.trim() || c.busy}>
          Save note
        </button>
      </div>
    </form>
  )
}

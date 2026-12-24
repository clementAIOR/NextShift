import { History, BookOpenCheck, Brain, CircleCheck, BookOpen, Sparkles } from 'lucide-react'
import { skills, type Advisor, type PastShift, type RecordOfSkill } from '../shared/model.ts'
import { Status, dateLabel, money, personName, type Controls } from './ui'

export function RecordList({ rows }: { rows: RecordOfSkill[] }) {
  return (
    <div className="record-list">
      {rows.map((r) => (
        <div key={r.skill}>
          <div className="spread wrap">
            <b>{skills[r.skill]}</b>
            <Status outcome={r.observation?.outcome} />
          </div>
          <span className="subtle inline">
            {r.passed ? <CircleCheck size={15} /> : <BookOpen size={15} />}
            {r.passed ? 'Lesson complete' : r.started ? 'Lesson in progress' : 'Lesson not started'}
          </span>
          {r.observation?.comment && <p className="long">{r.observation.comment}</p>}
        </div>
      ))}
    </div>
  )
}
export function SkillPanel({ a }: { a: Advisor }) {
  return (
    <div className="flow">
      <div className="notice">
        <b>Next shift · {skills[a.tomorrow.skill]}</b>
        <p className="inline">
          <Sparkles size={16} />
          {a.nextPractice}
        </p>
        <p>{a.tomorrow.reason}</p>
      </div>
      <h3>Practice over 28 shifts</h3>
      <p>
        Each day counts once per skill. A clean first attempt extends the review interval. A retry brings
        it forward.
      </p>
      {a.recall.map((r) => (
        <div className="recall" key={r.skill}>
          <div className="spread wrap">
            <b>{skills[r.skill]}</b>
            <span className="mini">
              {r.dueIn === null
                ? 'New'
                : r.dueIn <= 0
                  ? 'Review due'
                  : r.dueIn === 1
                    ? 'Due next shift'
                    : 'Due in ' + r.dueIn + ' shifts'}
            </span>
          </div>
          <div className="mini-bars" aria-hidden>
            {Array.from({ length: r.sessions || 1 }, (_, i) => (
              <i key={i} className={i < r.firstPass ? 'clean' : ''} />
            ))}
          </div>
          <small>
            {r.sessions
              ? r.firstPass + ' of ' + r.sessions + ' practice days completed without a retry'
              : 'No recent practice'}
          </small>
        </div>
      ))}
      <p className="subtle">
        Your manager’s observation takes priority. Sales figures never determine your practice.
      </p>
    </div>
  )
}
export function HistoryPanel({ history, c }: { history: PastShift[]; c: Controls }) {
  const rows = history.filter((r) => r.id === c.who.person)
  return (
    <div className="flow">
      <p>{personName(c.who.person)} · Last seven closed shifts</p>
      {rows.map((r) => (
        <article key={r.date} className="past">
          <b className="inline">
            <History size={16} />
            {dateLabel(r.date)}
          </b>
          <p>
            {money(r.sales)} of {money(r.target)} · {r.count}{' '}
            {r.count === 1 ? 'transaction' : 'transactions'}
          </p>
          <RecordList rows={r.records} />
          {r.extra && (
            <p className="inline">
              <BookOpenCheck size={17} />
              Optional practice complete
            </p>
          )}
          {r.reflection && (
            <p className="long">
              <b>Advisor</b> · {r.reflection}
            </p>
          )}
        </article>
      ))}
    </div>
  )
}
export function ReviewButton({ c, id }: { c: Controls; id: Advisor['id'] }) {
  return (
    <button className="secondary" onClick={() => c.show('skills', id)}>
      <Brain size={17} />
      Skill review
    </button>
  )
}

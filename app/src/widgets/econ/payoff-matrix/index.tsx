import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { WidgetShell } from '../../../components/widget'
import { bestResponses, cellKey, dominantStrategies, nashEquilibria, practiceRounds, sameSelections, workedExample, guidanceLevel, explainStrategy, explainEquilibria, comparisonChoices } from './model'
import type { Firm, Scenario } from './model'

type Task = 'a' | 'b' | 'nash'
type Outcome = 'correct' | 'revealed'
const tasks: Task[] = ['a', 'b', 'nash']
const definition = 'A strictly dominant strategy gives a firm a higher payoff regardless of what the other firm chooses. We will call this a dominant strategy in this activity.'
const nashDefinition = 'A Nash equilibrium is a combination of choices where neither firm can earn more by changing its own choice while the other firm keeps its choice fixed.'
const lesson = [
  { title: 'Each box shows two profits', text: 'A chooses a column. B chooses a row. Where they meet, A’s profit is on top and B’s is below.' },
  { title: 'Which price earns A more?', text: 'B stays at High Price. Compare only A’s numbers in that row.' },
  { title: 'Does Low Price win again?', text: 'Now B stays at Low Price. Compare A’s numbers in this row.' },
  { title: 'Now compare B’s profits', text: 'A stays at High Price. Compare only B’s numbers in that column.' },
  { title: 'Does Low Price win for B again?', text: 'Now A stays at Low Price. Compare B’s numbers in this column.' },
  { title: 'Find a box that works for both', text: 'A’s best choice and B’s best choice must meet in the same box. That box is a Nash equilibrium.' },
  { title: 'Would switching help either firm?', text: 'Start at Low Price / Low Price. Let one firm switch while the other stays put.' },
]

function expectedAnswer(scenario: Scenario, task: Task): string[] {
  const answers = task === 'nash'
    ? nashEquilibria(scenario.cells).map(cellKey)
    : dominantStrategies(scenario.cells, task).map(String)
  return answers.length ? answers : ['none']
}

interface MatrixProps {
  scenario: Scenario
  task?: Task
  selected: string[]
  confirmed: boolean
  highlight?: { firm: Firm; opposing: number }
  marks?: Firm[]
  demoTarget?: Task
  exampleCell?: string
  onSelect: (key: string) => void
}

function Matrix({ scenario, task, selected, confirmed, highlight, marks = [], demoTarget, exampleCell, onSelect }: MatrixProps) {
  const { firms, plans, cells } = scenario
  const selectionLabel = confirmed ? 'Confirmed correct' : 'Selected'
  const strategyHeader = (firm: Firm, index: number) => {
    const chosen = task === firm && selected.includes(String(index))
    const target = demoTarget === firm && index === dominantStrategies(cells, firm)[0]
    const fixed = highlight && highlight.firm !== firm && highlight.opposing === index
    return <button type="button" disabled={task !== firm || confirmed} aria-pressed={chosen}
      className={`pm-strategy ${chosen ? 'pm-selected' : ''} ${target ? 'pm-demo-target' : ''} ${fixed ? 'pm-fixed-choice' : ''}`} onClick={() => onSelect(String(index))}>
      {plans[index]}{chosen && <small>{selectionLabel}</small>}
      {target && !chosen && <small>Click here</small>}
      {fixed && <small>{firm.toUpperCase()} stays here</small>}
    </button>
  }
  return <>
    <p className="pm-scenario">{firms.a} (across the top, with its profit at the top of each box) and {firms.b} (down the left, with its profit at the bottom of each box) are independently choosing {scenario.description}; profits are in {scenario.units}.</p>
    <div className="pm-table-wrap">
      <table className="pm-matrix">
        <caption className="pm-sr-only">Payoff matrix. A chooses a column; B chooses a row. A’s profit is above B’s profit.</caption>
        <colgroup><col className="pm-axis-column" /><col className="pm-plan-column" /></colgroup>
        <colgroup><col span={plans.length} /></colgroup>
        <thead>
          <tr><td colSpan={2} /><th scope="colgroup" colSpan={plans.length}>{firms.a}</th></tr>
          <tr><td colSpan={2} />{plans.map((plan, c) => <th key={plan} scope="col">{strategyHeader('a', c)}</th>)}</tr>
        </thead>
        <tbody>{cells.map((row, r) => <tr key={plans[r]}>
          {r === 0 && <th className="pm-firm-b" scope="rowgroup" rowSpan={cells.length}>{firms.b}</th>}
          <th scope="row">{strategyHeader('b', r)}</th>
          {row.map((cell, c) => {
            const key = cellKey({ row: r, column: c })
            const target = demoTarget === 'nash' && nashEquilibria(cells).some(position => cellKey(position) === key)
            const chosen = task === 'nash' && selected.includes(key)
            const inStrategy = (task === 'a' && selected.includes(String(c))) || (task === 'b' && selected.includes(String(r)))
            const payoffs = <>{(['a', 'b'] as Firm[]).map(firm => {
              const best = marks.includes(firm) && bestResponses(cells, firm, firm === 'a' ? r : c).includes(firm === 'a' ? c : r)
              const active = highlight?.firm === firm && highlight.opposing === (firm === 'a' ? r : c)
              const higher = active && bestResponses(cells, firm, firm === 'a' ? r : c).includes(firm === 'a' ? c : r)
              return <span key={firm} className={`pm-payoff ${active ? 'pm-comparing' : ''} ${higher ? 'pm-higher-payoff' : ''} ${best ? 'pm-best' : ''}`}>
                <span>{firm.toUpperCase()}: <strong>{cell[firm]}</strong></span>
                {active && <small>{higher ? 'Higher profit' : `Compare ${firm.toUpperCase()}`}</small>}
                {best && <small>{firm.toUpperCase()}’s best choice</small>}
              </span>
            })}{chosen && <small className="pm-selection-label">{selectionLabel}</small>}{target && !chosen && <small>Click this box</small>}</>
            return <td key={c} className={`${chosen ? 'pm-selected' : ''} ${target ? 'pm-demo-target' : ''} ${exampleCell === key ? 'pm-example-cell' : ''} ${inStrategy ? `pm-strategy-selected pm-strategy-selected--${task} ${r === cells.length - 1 ? 'pm-last-row' : ''}` : ''}`}>
              {task === 'nash' ? <button type="button" className="pm-cell" disabled={confirmed} aria-pressed={chosen}
                aria-label={`A: ${plans[c]}; B: ${plans[r]}; A earns ${cell.a}, B earns ${cell.b} ${scenario.units}${chosen ? `; ${selectionLabel}` : ''}`}
                onClick={() => onSelect(key)}>{payoffs}</button>
                : <div className="pm-cell">{payoffs}</div>}
            </td>
          })}
        </tr>)}</tbody>
      </table>
    </div>
  </>
}

function Direction({ firm }: { firm: Firm }) {
  return <span className="pm-direction">
    <svg width="32" height="24" viewBox="0 0 32 24" aria-hidden="true" className={firm === 'b' ? 'pm-direction-down' : ''}>
      <path d="M3 12h24m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
    {firm === 'a' ? 'A: compare across a row' : 'B: compare down a column'}
  </span>
}

function Comparison({ scenario, firm, opposing }: { scenario: Scenario; firm: Firm; opposing: number }) {
  const choices = comparisonChoices(scenario, firm, opposing)
  const winner = choices.filter(choice => choice.best)
  const scale = Math.max(1, ...choices.map(choice => Math.abs(choice.payoff)))
  return <div className="pm-visual-comparison" aria-label={`Compare ${firm.toUpperCase()}’s profits when ${firm === 'a' ? 'B' : 'A'} chooses ${scenario.plans[opposing]}`}>
    <p className="pm-held-choice"><strong>{firm === 'a' ? 'B' : 'A'} stays:</strong> {scenario.plans[opposing]}</p>
    <Direction firm={firm} />
    <div className={`pm-comparison-options pm-comparison-options--${firm}`}>
      {choices.map(choice => <div className={`pm-comparison-option ${choice.best ? 'pm-comparison-winner' : ''}`} key={choice.plan}>
        <span>{choice.plan}</span>
        <strong>{choice.payoff}<small>million</small></strong>
        <div className="pm-profit-track" aria-hidden="true"><span style={{ width: `${Math.abs(choice.payoff) / scale * 100}%` }} /></div>
        <small>{choice.best ? winner.length > 1 ? 'Equal profit' : 'Higher profit' : 'Lower profit'}</small>
      </div>)}
    </div>
    <p className="pm-comparison-result">{winner.length === 1 ? <><strong>{winner[0].payoff} &gt; {choices.find(choice => !choice.best)?.payoff}.</strong> {firm.toUpperCase()} chooses {winner[0].plan}.</> : 'Same profit. Both choices are equally good.'}</p>
  </div>
}

function Switching({ scenario }: { scenario: Scenario }) {
  const equilibrium = nashEquilibria(scenario.cells)[0]
  if (!equilibrium) return null
  const { row, column } = equilibrium
  const current = scenario.cells[row][column]
  return <div className="pm-switching" aria-label="Can either firm earn more by switching alone?">
    <p>At <strong>A {scenario.plans[column]} / B {scenario.plans[row]}</strong>:</p>
    {(['a', 'b'] as Firm[]).map(firm => {
      const alternative = firm === 'a' ? scenario.cells[row][1 - column].a : scenario.cells[1 - row][column].b
      return <div className="pm-switch-test" key={firm}>
        <span><strong>{firm.toUpperCase()} switches alone</strong><small>{firm === 'a' ? 'B' : 'A'} stays put</small></span>
        <span className="pm-switch-values"><strong>{current[firm]}</strong><svg width="26" height="20" viewBox="0 0 32 24" aria-label="changes to"><path d="M3 12h24m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg><strong>{alternative}</strong></span>
        <span className="pm-switch-verdict">{alternative < current[firm] ? 'Earns less' : 'No gain'}</span>
      </div>
    })}
    <p><strong>Neither earns more by switching.</strong> This is a Nash equilibrium.</p>
  </div>
}

const guidanceCopy: Record<Task, { full: string; brief: string; minimal: string }> = {
  a: {
    full: 'Compare A’s profits across each row. Does the same price win both times?',
    brief: 'Check A’s profits in both rows.',
    minimal: 'Your turn: A’s strategy.',
  },
  b: {
    full: 'Compare B’s profits down each column. If the winning price changes, choose No dominant strategy.',
    brief: 'Check B’s profits in both columns.',
    minimal: 'Your turn: B’s strategy.',
  },
  nash: {
    full: 'Find every box where neither firm can earn more by switching alone.',
    brief: 'Find the boxes that work for both firms.',
    minimal: 'Your turn: all equilibrium boxes.',
  },
}

export default function PayoffMatrix() {
  const [mode, setMode] = useState<'lesson' | 'demo' | 'practice'>('lesson')
  const [step, setStep] = useState(0)
  const [lessonSelected, setLessonSelected] = useState<string[]>([])
  const [lessonCorrect, setLessonCorrect] = useState(false)
  const [review, setReview] = useState(false)
  const [taskIndex, setTaskIndex] = useState(0)
  const [roundIndex, setRoundIndex] = useState(0)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [needsHelp, setNeedsHelp] = useState(false)
  const [practiceSelected, setPracticeSelected] = useState<string[]>([])
  const [outcomes, setOutcomes] = useState<Partial<Record<Task, Outcome>>>({})
  const [hintCount, setHintCount] = useState(0)
  const [comparisonIndex, setComparisonIndex] = useState(0)
  const [feedback, setFeedback] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const practice = mode !== 'lesson'
  const demo = mode === 'demo'
  const complete = practice && taskIndex === tasks.length
  const task = tasks[Math.min(taskIndex, tasks.length - 1)]
  const scenario = mode === 'practice' ? practiceRounds[roundIndex] : workedExample
  const lessonTask: Task | undefined = step === 2 ? 'a' : step === 4 ? 'b' : step === 5 ? 'nash' : undefined
  const activeTask = practice ? complete ? undefined : task : lessonTask
  const solved = practice ? Boolean(outcomes[task]) : lessonCorrect
  const selected = practice ? practiceSelected : lessonSelected
  const support = guidanceLevel(correctAnswers, needsHelp || demo)
  const reasons = (currentTask: Task) => currentTask === 'nash' ? explainEquilibria(scenario) : explainStrategy(scenario, currentTask)
  const moveFocus = () => requestAnimationFrame(() => heading.current?.focus())
  const stage = practice ? 3 : step === 0 ? 0 : step < 5 ? 1 : 2
  const title = practice
    ? complete ? demo ? 'You’re ready to practice' : 'Matrix complete'
      : task === 'nash' ? 'Where is the equilibrium?' : `What should Firm ${task.toUpperCase()} choose?`
    : lesson[step].title

  function resetQuestion() {
    setPracticeSelected([])
    setHintCount(0)
    setComparisonIndex(0)
    setNeedsHelp(false)
    setFeedback('')
    setReview(false)
    moveFocus()
  }

  function startPractice(nextMode: 'demo' | 'practice') {
    setMode(nextMode)
    setTaskIndex(0)
    setRoundIndex(0)
    setCorrectAnswers(0)
    setOutcomes({})
    resetQuestion()
  }

  function goToSection(index: number) {
    if (index === stage) return
    // Leaving the demo prepares independent practice; actual practice keeps its progress.
    if (demo) startPractice('practice')
    setMode(index === 3 ? 'practice' : 'lesson')
    if (index !== 3) {
      setStep([0, 1, 5][index])
      setLessonSelected([])
      setLessonCorrect(false)
    }
    setFeedback('')
    setReview(false)
    moveFocus()
  }

  function select(key: string) {
    setFeedback('')
    if (practice) {
      setPracticeSelected(previous => task !== 'nash' || key === 'none' ? [key]
        : previous.includes(key) ? previous.filter(item => item !== key) : [...previous.filter(item => item !== 'none'), key])
    } else if (lessonTask) {
      setLessonSelected([key])
      const correct = sameSelections([key], expectedAnswer(workedExample, lessonTask))
      setLessonCorrect(correct)
      setFeedback(correct
        ? lessonTask === 'nash' ? 'Correct. Both best responses meet at A: Low Price; B: Low Price, with profits A: 5; B: 5.'
          : `Correct. Low Price wins both comparisons. It is ${lessonTask.toUpperCase()}’s dominant strategy.`
        : lessonTask === 'nash' ? 'Try again. At this box, at least one firm can earn more by switching alone. Look for both best-response labels in the same box.'
          : `Try again. Compare ${lessonTask.toUpperCase()}’s own payoffs: Low Price earns 10 instead of 8 in one comparison, and 5 instead of 3 in the other.`)
    }
  }

  function advance() {
    if (practice) setTaskIndex(taskIndex + 1)
    else {
      setStep(step + 1)
      setLessonSelected([])
      setLessonCorrect(false)
    }
    resetQuestion()
  }

  function comparisonHint() {
    return task === 'nash'
      ? 'Can A earn more across this row? Can B earn more down this column? Check every box you select.'
      : `Look at the two highlighted ${task.toUpperCase()} profits. Which is higher? Then check the other ${task === 'a' ? 'row' : 'column'}.`
  }

  function shortAnswer() {
    if (task === 'nash') {
      const count = nashEquilibria(scenario.cells).length
      return `${count === 1 ? 'One equilibrium box' : `${count} equilibrium boxes`}. In each, neither firm earns more by switching alone.`
    }
    const strategy = dominantStrategies(scenario.cells, task)
    return strategy.length
      ? `${scenario.plans[strategy[0]]} wins both comparisons. It is ${task.toUpperCase()}’s dominant strategy.`
      : `${task.toUpperCase()}’s better choice changes. Neither plan always wins, so there is no dominant strategy.`
  }

  function checkAnswer() {
    if (!practiceSelected.length) {
      setFeedback('Choose an answer first. Use the “No” option if appropriate; a skipped question is not an answer.')
      return
    }
    const correct = sameSelections(practiceSelected, expectedAnswer(scenario, task))
    if (correct) {
      setOutcomes(previous => ({ ...previous, [task]: 'correct' }))
      if (!demo && !needsHelp) setCorrectAnswers(previous => previous + 1)
      setFeedback(`Correct. ${shortAnswer()}`)
    } else {
      setNeedsHelp(true)
      setFeedback(`Try again. ${comparisonHint()}`)
    }
  }

  function hint() {
    setNeedsHelp(true)
    if (hintCount > 0 && task !== 'nash') setComparisonIndex(1 - comparisonIndex)
    setFeedback(task === 'nash' && hintCount > 0 ? 'Look for both best-choice labels in the same box.' : comparisonHint())
    setHintCount(hintCount + 1)
  }

  const marks: Firm[] = practice
    ? complete || (task === 'nash' && (solved || demo || hintCount > 1)) ? ['a', 'b'] : solved && task !== 'nash' ? [task] : []
    : step >= 5 ? ['a', 'b'] : []
  const showComparisons = practice && !complete && task !== 'nash' && (demo || needsHelp || solved)
  const highlight = !practice && step >= 1 && step <= 4
    ? { firm: (step <= 2 ? 'a' : 'b') as Firm, opposing: step === 1 || step === 3 ? 0 : 1 }
    : showComparisons ? { firm: task, opposing: comparisonIndex } : undefined
  const demonstration = task === 'nash'
    ? 'Click the marked payoff box, then Check answer.'
    : `Click the marked ${task === 'a' ? 'column header' : 'row header'}, then Check answer.`

  return <main className="page pm-activity">
    <div className="container pm-container">
      <Link className="pm-back" to="/econ">Economics / Game theory</Link>
      <header className="pm-page-header">
        <h1>Payoff Matrices</h1>
        <p>A payoff matrix shows what each firm earns for every combination of choices. Each firm chooses independently, without knowing the other firm’s choice. A larger payoff is better for that firm.</p>
      </header>
      <section className="pm-phase-banner" aria-label="Current lesson phase">
        <div>
          <h2>{!practice ? 'Start with a guided walkthrough' : demo ? 'Guided practice demo' : 'Try it yourself'}</h2>
          <p>{!practice
            ? 'Follow the worked example first. Then try a new matrix yourself.'
            : demo
              ? 'Try the controls with marked answers. Then solve a new matrix yourself.'
              : 'New matrix. Your choices. Check your answers when you’re ready.'}</p>
        </div>
        {!practice && <button type="button" className="pm-text-button" onClick={() => goToSection(3)}>Go straight to practice</button>}
        {practice && <button type="button" className="pm-text-button" onClick={() => goToSection(0)}>Return to walkthrough</button>}
      </section>
      <nav aria-label="Lesson sections"><ol className="pm-progress">
        {['Read the matrix', 'Dominant strategies', 'Nash equilibrium', 'Practice'].map((label, index) =>
          <li key={label}><button type="button" aria-current={stage === index ? 'step' : undefined}
            onClick={() => goToSection(index)}>{label}</button></li>,
        )}
      </ol></nav>
      <WidgetShell className="pm-shell"
        controls={<section className="pm-controls pm-stack" aria-label="Lesson controls">
          <p className="pm-step">{practice ? demo ? `Practice demo · ${Math.min(taskIndex + 1, 3)} of 3` : `Practice matrix ${roundIndex + 1} of ${practiceRounds.length}${complete ? '' : ` · Question ${taskIndex + 1} of 3`}` : `Walkthrough · Step ${step + 1} of ${lesson.length}`}</p>
          <h2 tabIndex={-1} ref={heading}>{title}</h2>
          {!practice && <p>{lesson[step].text}</p>}
          {!practice && step === 0 && <>
            <p><strong>Example:</strong> If A chooses Low Price and B chooses High Price, use the right column and top row. A earns $10 million and B earns $3 million.</p>
            <div className="pm-read-pair" aria-label="Profits in the outlined box">
              <span>A earns <strong>$10m</strong></span><span>B earns <strong>$3m</strong></span>
            </div>
            <p className="pm-help-note">Each firm chooses independently. A larger profit is better.</p>
          </>}
          {highlight && <Comparison scenario={scenario} firm={highlight.firm} opposing={highlight.opposing} />}
          {!practice && (step === 2 || step === 4) && <p className="pm-simple-definition"><strong>Same winner twice?</strong> That’s a dominant strategy.</p>}
          {!practice && step === 5 && <p className="pm-help-note">“Best choice” means the highest profit, given the other firm’s choice. This is also called a best response.</p>}
          {((!practice && step === 6) || (practice && !complete && task === 'nash' && (demo || solved))) && <Switching scenario={scenario} />}
          {practice && !complete && <>
            {demo ? <div className="pm-demo-note"><strong>Try the controls</strong><p>{demonstration}</p></div>
              : !solved && <div className="pm-guidance" data-guidance={support}>
                {support !== 'minimal' && <Direction firm={task === 'nash' ? 'a' : task} />}
                {task === 'nash' && support !== 'minimal' && <Direction firm="b" />}
                <p>{guidanceCopy[task][support]}</p>
              </div>}
            {showComparisons && <div className="pm-comparison-tabs" aria-label="Choose a comparison">
              {scenario.plans.map((plan, index) => <button className="pm-compare-tab" key={plan} aria-pressed={comparisonIndex === index} onClick={() => setComparisonIndex(index)}>
                {task === 'a' ? 'B' : 'A'}: {plan}
              </button>)}
            </div>}
          </>}
          {activeTask && <p className="pm-prompt">{demo ? 'Follow the marked box in the matrix.' : activeTask === 'a' ? 'Click the column header box for Firm A’s dominant strategy.' : activeTask === 'b' ? 'Click the row header box for Firm B’s dominant strategy.' : practice ? 'Click every payoff box that is a Nash equilibrium.' : 'Click the payoff box where neither firm can improve by changing its choice alone.'}</p>}
          {practice && !complete && !solved && <>
            <button className="pm-none" aria-pressed={selected.includes('none')} onClick={() => select('none')}>
              {task === 'nash' ? 'No pure-strategy Nash equilibrium' : 'No dominant strategy'}{selected.includes('none') ? ' · Selected' : ''}
            </button>
            <button className="btn pm-primary" onClick={checkAnswer}>Check answer</button>
            <div className="pm-actions">
              <button className="pm-text-button" onClick={hint}>{hintCount ? 'Another hint' : 'Hint'}</button>
              <button className="pm-text-button" onClick={() => { setPracticeSelected([]); setFeedback('Selection cleared. Try a new answer.') }}>Try again</button>
              <button className="pm-text-button" onClick={() => {
                setPracticeSelected(expectedAnswer(scenario, task))
                setOutcomes(previous => ({ ...previous, [task]: 'revealed' }))
                setFeedback(`Solution revealed. ${shortAnswer()}`)
              }}>Show solution</button>
            </div>
          </>}
          <div className="pm-feedback" role="status" aria-live="polite" aria-atomic="true">{feedback}</div>
          {((practice && solved && !complete) || (!practice && step < 6 && (!lessonTask || lessonCorrect))) && <button className="btn pm-primary" onClick={advance}>Continue</button>}
          {!practice && step > 0 && <>
            <button className="pm-text-button" aria-expanded={review} onClick={() => setReview(!review)}>Review explanation</button>
            {review && <div className="pm-review">{lesson.slice(0, step).map(item => <p key={item.title}><strong>{item.title}.</strong> {item.text}</p>)}</div>}
          </>}
          {!practice && step === 6 && <>
            <p><strong>Review complete.</strong> Go through the worked example again, or move on to practice with a different matrix.</p>
            <button className="btn pm-primary" onClick={() => startPractice('practice')}>Go to practice</button>
            <button className="btn" onClick={() => goToSection(0)}>Continue reviewing</button>
            <button className="pm-text-button" onClick={() => startPractice('demo')}>Optional: show the practice controls</button>
          </>}
          {complete && <>
            {demo ? <>
              <p>In practice, choose a strategy header or select every equilibrium box, then check your answer. Your choices stay selected after checking. Hints and solutions are available one question at a time.</p>
              <button className="btn pm-primary" onClick={() => startPractice('practice')}>Try it yourself</button>
            </> : roundIndex < practiceRounds.length - 1 ? <>
              {roundIndex === 0 && <p>Both firms do not need dominant strategies for an equilibrium to exist. Here, only A has a dominant strategy, but both play a best response at Premium / Premium.</p>}
              <p>The next matrix has different payoffs. Check the numbers again.</p>
              <button className="btn pm-primary" onClick={() => { setRoundIndex(roundIndex + 1); setTaskIndex(0); setOutcomes({}); resetQuestion() }}>Next matrix</button>
            </> : <>
              <p>You’ve finished all three practice matrices, including one with more than one pure-strategy equilibrium.</p>
              <button className="btn pm-primary" onClick={() => startPractice('practice')}>Start a new attempt</button>
            </>}
            <button className="pm-text-button" onClick={() => { setMode('lesson'); setStep(0); setLessonSelected([]); setLessonCorrect(false); resetQuestion() }}>Review worked example</button>
          </>}
        </section>}
      >
        <section className="pm-workspace pm-stack" aria-label={practice ? demo ? 'Practice demonstration matrix' : 'Practice matrix' : 'Worked-example matrix'}>
          <Matrix scenario={scenario} task={activeTask} selected={selected} confirmed={solved} highlight={highlight} marks={marks}
            demoTarget={demo && !complete && !solved ? task : undefined} exampleCell={!practice && step === 0 ? '0-1' : !practice && step === 6 ? '1-1' : undefined} onSelect={select} />
          <p className="pm-matrix-note">Strategy: one firm’s choice. Equilibrium: a box combining both choices.</p>
          {!practice && step === 6 && <p>Both firms would earn 8 at High Price, but either could increase its own payoff to 10 by switching alone. The largest combined payoff does not determine Nash equilibrium.</p>}
          <details className="pm-concepts">
            <summary>Concepts and reading rules</summary>
            <div className="pm-stack">
              <p><strong>For A, compare across a row. For B, compare down a column. Always compare that firm’s own payoffs.</strong></p>
              <p>{definition}</p>
              <p>{nashDefinition}</p>
              <p>A best response is a firm’s highest-paying choice given the other firm’s choice. Tied payoffs are equally good best responses, but a tied strategy is not strictly dominant.</p>
              <p>A firm can have no dominant strategy and still be part of a Nash equilibrium. Some matrices have multiple pure-strategy equilibria or none. We use only pure strategies: each firm chooses one plan for certain. Mixed strategies are outside this activity.</p>
            </div>
          </details>
          {((!practice && step >= 3) || (practice && Object.keys(outcomes).length > 0)) && <details className="pm-summary" open={complete}>
            <summary>Confirmed answers{practice ? ` · ${Object.keys(outcomes).length} of 3` : ''}</summary>
            <div className="pm-stack">
              {!practice ? <>
                <p><strong>A: Low Price.</strong> Dominant because 10 &gt; 8 and 5 &gt; 3.</p>
                {step >= 5 && <p><strong>B: Low Price.</strong> Dominant because 10 &gt; 8 and 5 &gt; 3.</p>}
              </> : tasks.filter(item => outcomes[item]).map(item => <p key={item}>
                <strong>{outcomes[item] === 'revealed' ? 'Solution revealed' : 'Answered correctly'}.</strong> {reasons(item)}
              </p>)}
            </div>
          </details>}
        </section>
      </WidgetShell>
    </div>
  </main>
}

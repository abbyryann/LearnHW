export type Firm = 'a' | 'b'
export type Cell = { a: number; b: number }
export type Position = { row: number; column: number }
export interface Scenario {
  firms: { a: string; b: string }
  plans: string[]
  units: string
  description: string
  cells: Cell[][] // B's rows, A's columns
}

export const workedExample: Scenario = {
  firms: { a: 'Firm A', b: 'Firm B' },
  plans: ['High Price', 'Low Price'],
  units: 'millions of dollars',
  description: 'a High Price or Low Price plan',
  cells: [[{ a: 8, b: 8 }, { a: 10, b: 3 }], [{ a: 3, b: 10 }, { a: 5, b: 5 }]],
}

export const practiceExample: Scenario = {
  firms: { a: 'Firm A', b: 'Firm B' },
  plans: ['Basic', 'Premium'],
  units: 'millions of dollars',
  description: 'a Basic or Premium plan',
  cells: [[{ a: 6, b: 7 }, { a: 9, b: 2 }], [{ a: 4, b: 5 }, { a: 7, b: 6 }]],
}

export const practiceRounds: Scenario[] = [
  practiceExample,
  {
    ...practiceExample,
    cells: [[{ a: 9, b: 3 }, { a: 5, b: 5 }], [{ a: 7, b: 8 }, { a: 3, b: 9 }]],
  },
  {
    ...practiceExample,
    cells: [[{ a: 8, b: 8 }, { a: 3, b: 2 }], [{ a: 2, b: 3 }, { a: 7, b: 7 }]],
  },
]

/** Only independently correct answers reduce support; help restores it locally. */
export function guidanceLevel(correctAnswers: number, needsHelp: boolean): 'full' | 'brief' | 'minimal' {
  if (needsHelp || correctAnswers < 2) return 'full'
  return correctAnswers < 5 ? 'brief' : 'minimal'
}

/** The two own payoffs to compare, with their positions in the displayed matrix. */
export function comparisonChoices(scenario: Scenario, firm: Firm, opposing: number) {
  const best = bestResponses(scenario.cells, firm, opposing)
  return scenario.plans.map((plan, own) => {
    const position = firm === 'a' ? { row: opposing, column: own } : { row: own, column: opposing }
    return { plan, position, payoff: scenario.cells[position.row][position.column][firm], best: best.includes(own) }
  })
}

export function explainStrategy(scenario: Scenario, firm: Firm): string {
  const { cells, plans } = scenario
  const dominant = dominantStrategies(cells, firm)
  const comparisons = plans.map((plan, opposing) => {
    const responses = bestResponses(cells, firm, opposing)
    const values = firm === 'a' ? cells[opposing].map(cell => cell.a) : cells.map(row => row[opposing].b)
    return `If ${firm === 'a' ? 'B' : 'A'} chooses ${plan}, ${firm.toUpperCase()} prefers ${responses.map(index => plans[index]).join(' or ')} (${values.join(' vs. ')}).`
  }).join(' ')
  return `${firm.toUpperCase()}: ${dominant.length ? plans[dominant[0]] : 'No dominant strategy'}. ${comparisons} ${dominant.length ? 'The same strategy earns strictly more in every comparison.' : 'No single strategy earns strictly more for every opposing choice.'}`
}

export function explainEquilibria(scenario: Scenario): string {
  const equilibria = nashEquilibria(scenario.cells)
  if (!equilibria.length) return 'No pure-strategy Nash equilibrium: at every box, at least one firm can earn more by changing its choice alone.'
  return `${equilibria.length === 1 ? 'Unique Nash equilibrium' : `${equilibria.length} pure-strategy Nash equilibria`}: ${equilibria.map(({ row, column }) => {
    const cell = scenario.cells[row][column]
    const aAlternative = Math.max(...scenario.cells[row].filter((_, index) => index !== column).map(other => other.a))
    const bAlternative = Math.max(...scenario.cells.filter((_, index) => index !== row).map(other => other[column].b))
    return `A ${scenario.plans[column]}, B ${scenario.plans[row]} (A: ${cell.a}; B: ${cell.b}). By switching alone, A would earn ${aAlternative} instead of ${cell.a}, and B would earn ${bAlternative} instead of ${cell.b}`
  }).join('; ')}. Both firms are playing a best response.`
}

/** All highest-paying choices, including ties, for a fixed opposing choice. */
export function bestResponses(cells: Cell[][], firm: Firm, opposing: number): number[] {
  const values = firm === 'a' ? cells[opposing].map(cell => cell.a) : cells.map(row => row[opposing].b)
  const best = Math.max(...values)
  return values.flatMap((value, index) => value === best ? [index] : [])
}

/** A strategy must strictly beat every alternative for every opposing choice. */
export function dominantStrategies(cells: Cell[][], firm: Firm): number[] {
  const ownCount = firm === 'a' ? cells[0].length : cells.length
  const opposingCount = firm === 'a' ? cells.length : cells[0].length
  const payoff = (own: number, opposing: number) => firm === 'a' ? cells[opposing][own].a : cells[own][opposing].b
  return Array.from({ length: ownCount }, (_, own) => own).filter(own =>
    Array.from({ length: opposingCount }, (_, opposing) => opposing).every(opposing =>
      Array.from({ length: ownCount }, (_, other) => other).every(other =>
        other === own || payoff(own, opposing) > payoff(other, opposing),
      ),
    ),
  )
}

export function nashEquilibria(cells: Cell[][]): Position[] {
  return cells.flatMap((row, r) => row.flatMap((_, c) =>
    bestResponses(cells, 'a', r).includes(c) && bestResponses(cells, 'b', c).includes(r)
      ? [{ row: r, column: c }] : [],
  ))
}

export function cellKey(position: Position): string {
  return `${position.row}-${position.column}`
}

export function sameSelections(selected: string[], expected: string[]): boolean {
  const choices = new Set(selected)
  return choices.size === expected.length && expected.every(choice => choices.has(choice))
}

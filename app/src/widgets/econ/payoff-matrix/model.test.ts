import { describe, expect, it } from 'vitest'
import { bestResponses, cellKey, dominantStrategies, nashEquilibria, practiceExample, sameSelections, workedExample, practiceRounds, guidanceLevel, explainStrategy, explainEquilibria, comparisonChoices } from './model'

describe('payoff comparisons in B rows and A columns', () => {
  it('finds both Low Price dominant strategies and the worked equilibrium', () => {
    expect(dominantStrategies(workedExample.cells, 'a')).toEqual([1])
    expect(dominantStrategies(workedExample.cells, 'b')).toEqual([1])
    expect(nashEquilibria(workedExample.cells)).toEqual([{ row: 1, column: 1 }])
  })

  it('finds an equilibrium even though B has no dominant strategy', () => {
    expect(dominantStrategies(practiceExample.cells, 'a')).toEqual([1])
    expect(dominantStrategies(practiceExample.cells, 'b')).toEqual([])
    expect(bestResponses(practiceExample.cells, 'b', 0)).toEqual([0])
    expect(bestResponses(practiceExample.cells, 'b', 1)).toEqual([1])
    expect(nashEquilibria(practiceExample.cells)).toEqual([{ row: 1, column: 1 }])
  })

  it('includes tied best responses without calling them strictly dominant', () => {
    const cells = [[{ a: 2, b: 2 }, { a: 2, b: 2 }], [{ a: 2, b: 2 }, { a: 2, b: 2 }]]
    expect(bestResponses(cells, 'a', 0)).toEqual([0, 1])
    expect(bestResponses(cells, 'b', 1)).toEqual([0, 1])
    expect(dominantStrategies(cells, 'a')).toEqual([])
    expect(dominantStrategies(cells, 'b')).toEqual([])
    expect(nashEquilibria(cells)).toHaveLength(4)
  })

  it('finds multiple pure equilibria in a coordination game', () => {
    const cells = [[{ a: 3, b: 3 }, { a: 0, b: 0 }], [{ a: 0, b: 0 }, { a: 2, b: 2 }]]
    expect(nashEquilibria(cells)).toEqual([{ row: 0, column: 0 }, { row: 1, column: 1 }])
    expect(dominantStrategies(cells, 'a')).toEqual([])
  })

  it('finds no pure equilibrium in matching pennies', () => {
    const cells = [[{ a: 1, b: -1 }, { a: -1, b: 1 }], [{ a: -1, b: 1 }, { a: 1, b: -1 }]]
    expect(nashEquilibria(cells)).toEqual([])
  })

  it('rejects a weakly dominant strategy when one opposing choice ties', () => {
    const cells = [[{ a: 1, b: 0 }, { a: 2, b: 0 }], [{ a: 3, b: 0 }, { a: 3, b: 0 }]]
    expect(dominantStrategies(cells, 'a')).toEqual([])
  })

  it('checks the entire answer set, independent of order', () => {
    expect(sameSelections(['1-1', '0-0'], ['0-0', '1-1'])).toBe(true)
    expect(sameSelections(['1-1'], ['0-0', '1-1'])).toBe(false)
    expect(sameSelections(['1-1', '0-1'], ['1-1'])).toBe(false)
    expect(sameSelections(['none'], ['1-1'])).toBe(false)
    expect(sameSelections([], ['none'])).toBe(false)
    expect(cellKey({ row: 1, column: 0 })).toBe('1-0')
  })

  it('varies practice answers so students must compare each new matrix', () => {
    const second = practiceRounds[1]
    expect(dominantStrategies(second.cells, 'a')).toEqual([0])
    expect(dominantStrategies(second.cells, 'b')).toEqual([1])
    expect(nashEquilibria(second.cells)).toEqual([{ row: 1, column: 0 }])
    const third = practiceRounds[2]
    expect(dominantStrategies(third.cells, 'a')).toEqual([])
    expect(dominantStrategies(third.cells, 'b')).toEqual([])
    expect(nashEquilibria(third.cells)).toEqual([{ row: 0, column: 0 }, { row: 1, column: 1 }])
  })

  it('maps visual comparisons across A’s row and down B’s column', () => {
    expect(comparisonChoices(workedExample, 'a', 0)).toEqual([
      { plan: 'High Price', position: { row: 0, column: 0 }, payoff: 8, best: false },
      { plan: 'Low Price', position: { row: 0, column: 1 }, payoff: 10, best: true },
    ])
    expect(comparisonChoices(practiceExample, 'b', 1)).toEqual([
      { plan: 'Basic', position: { row: 0, column: 1 }, payoff: 2, best: false },
      { plan: 'Premium', position: { row: 1, column: 1 }, payoff: 6, best: true },
    ])
    const tied = { ...workedExample, cells: [[{ a: 2, b: 1 }, { a: 2, b: 0 }], ...workedExample.cells.slice(1)] }
    expect(comparisonChoices(tied, 'a', 0).map(choice => choice.best)).toEqual([true, true])
  })

  it('reduces support after successful independent answers and restores it on help', () => {
    expect(guidanceLevel(0, false)).toBe('full')
    expect(guidanceLevel(1, false)).toBe('full')
    expect(guidanceLevel(2, false)).toBe('brief')
    expect(guidanceLevel(4, false)).toBe('brief')
    expect(guidanceLevel(5, false)).toBe('minimal')
    expect(guidanceLevel(8, true)).toBe('full')
  })

  it('explains solutions from the displayed scenario without using an old answer key', () => {
    expect(explainStrategy(practiceExample, 'a')).toContain('A: Premium.')
    expect(explainStrategy(practiceExample, 'b')).toContain('B: No dominant strategy.')
    expect(explainEquilibria(practiceExample)).toContain('A Premium, B Premium (A: 7; B: 6)')
    expect(explainStrategy(practiceRounds[1], 'a')).toContain('A: Basic.')
    expect(explainEquilibria(practiceRounds[2])).toContain('2 pure-strategy Nash equilibria')
    expect(explainEquilibria(practiceRounds[2])).toContain('A Basic, B Basic')
    expect(explainEquilibria(practiceRounds[2])).toContain('A Premium, B Premium')
  })
})

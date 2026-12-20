import { describe, expect, it } from 'vitest'
import { latestArrival } from './delivery-date.js'

const TODAY = new Date('2026-12-20T15:00:00Z')

describe('latestArrival', () => {
  it.each([
    { text: 'FREE delivery Tomorrow, 21 Dec', expected: '2026-12-21' },
    { text: 'Saturday, 27 December', expected: '2026-12-27' },
    { text: '24 - 27 December', expected: '2026-12-27' },
    { text: 'FREE delivery 24-27 December', expected: '2026-12-27' },
    { text: '30 December - 2 January', expected: '2027-01-02' },
    { text: 'Monday, 4 January', expected: '2027-01-04' },
    { text: 'Tomorrow', expected: '2026-12-21' },
    { text: 'Today 5pm - 10pm', expected: '2026-12-20' },
    { text: 'Arrives before Christmas, 23 Dec. Order within 3 hrs 20 mins', expected: '2026-12-23' },
  ])('reads "$text" as $expected', ({ text, expected }) => {
    expect(latestArrival(text, TODAY)).toBe(expected)
  })

  it.each(['FREE delivery for Prime members', '', 'Delivery details', 'Order within 3 hrs 20 mins'])(
    'finds no date in "%s"',
    text => {
      expect(latestArrival(text, TODAY)).toBeNull()
    },
  )
})

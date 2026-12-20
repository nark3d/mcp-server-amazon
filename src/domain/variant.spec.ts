import { describe, expect, it } from 'vitest'
import { variantsFrom } from './variant.js'

describe('variantsFrom', () => {
  it('splits each line at its first colon', () => {
    expect(variantsFrom(['Colour Name: Cosy Collection', 'Size: Pack of 4: Large'])).toEqual([
      { name: 'Colour Name', value: 'Cosy Collection' },
      { name: 'Size', value: 'Pack of 4: Large' },
    ])
  })

  it('drops a line that is not a name and a value', () => {
    expect(variantsFrom(['Eligible for free delivery', 'Scent:', ''])).toEqual([])
  })
})

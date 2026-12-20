import { describe, expect, it } from 'vitest'
import { parsePage } from './html-scope.js'
import { matchValue, text } from './selector-match.js'

const html = `<html><body><div class="udm-primary-delivery-message">
  <style>.cart-cdt-urgent-color {color: #B12704}</style>
  FREE delivery <span>Tomorrow, 21 Dec</span>
  <script>window.ue = 1</script>
</div></body></html>`

describe('matchValue', () => {
  it('reads the words on the page and none of the style or script inside them', () => {
    const match = matchValue(parsePage(html), [text('.udm-primary-delivery-message')])
    expect(match?.value).toBe('FREE delivery Tomorrow, 21 Dec')
  })
})

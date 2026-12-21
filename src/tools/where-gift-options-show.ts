const NO_CHECKOUT = 'The basket is empty, so there is no checkout to hold gift options.'

export function whereGiftOptionsShow(checkout: string | null): string {
  if (checkout === null) return NO_CHECKOUT
  return (
    `Amazon keeps a gift message only in the checkout it was saved in: ${checkout} ` +
    "Another browser cannot open that checkout, so the account holder pays from a window of the server's browser, " +
    'which the open-checkout-window tool opens. ' +
    'A checkout started from the basket does not have the message, and this one lapses after some hours. ' +
    'A change to the basket starts a new checkout without the messages, so set gift options last.'
  )
}

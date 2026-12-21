# 10. The server may choose a saved delivery address

Date: 2026-12-21

## Status

Proposed. Widens the gate of [record 6](0006-the-server-may-set-gift-options-and-never-pays.md) by one page and
one save, behind a switch of its own.

## Context

Presents in one order go to different people. Amazon's checkout has a page that sends each item to a different
address from the account's address book. Until now the server could not reach it, so the account holder matched
every item to an address by hand in the checkout window of [record 9](0009-the-account-holder-pays-in-a-window-of-the-servers-browser.md).

Runs against amazon.co.uk on 2026-12-21 showed how the page works.

- It is `/checkout/p/<purchase>/itemselect`, and it opens directly in a checkout that already exists.
- Each line has its title and a list of the saved addresses, with the one chosen for it.
- Changing a line's address sends one request to `/checkout/p/<purchase>/set/ship-to-multi` at once. The page is
  then drawn again. There is no further button to press.
- The choice is still there when the page is opened again, and the gift messages of that checkout are unchanged.

## Decision

Two tools, registered only when `basket.allowDeliveryAddresses` is on.

`get-delivery-addresses` reads the page: each basket item with its address, and the saved addresses.

`set-delivery-address` takes an ASIN and words from a saved address. It finds the one saved address that has every
word, chooses it for that item's line, waits for Amazon's answer to the save, opens the page again and checks the
line now shows that address. No match, or more than one, is an error that lists the address book.

For these tools the gate lets through the way in from the basket, the gift options page it lands on, the
delivery addresses page and the save of one address. Everything else in checkout stays refused, the order review
and payment pages included.

The server types no address. It chooses among addresses the account holder has already saved.

Both tools use the checkout the gift tools kept, as [record 8](0008-gift-options-live-in-one-checkout.md) has it,
and start a new one only when there is none or it no longer matches the basket.

## Consequences

The server now changes where an order will be delivered. A wrong choice sends a parcel to the wrong saved address,
so the tool checks what the page shows afterwards and its description asks for the user's confirmation.

The replies carry names and addresses from the address book to the assistant. That is why the switch is separate
from the gift switch and off by default.

An address that is not in the address book cannot be used. Adding one stays with the account holder, in Amazon's
own address book. A tool that types a new address would be a decision of its own.

Two lines with the same title cannot be told apart, and the tool refuses them.

Amazon asks for the password before this page as it does before gift options, so the 15 minutes of record 8 apply.

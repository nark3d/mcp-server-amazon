# 11. The server looks in a window of its own before it says signed-out

Date: 2026-12-27

## Status

Proposed. Amends [record 7](0007-nothing-holds-the-session.md): a `signed-out` reply is no longer the first
thing that happens when a page asks for a sign-in.

## Context

Record 4 left open whether Amazon treats the headless browser and the login window as one session. The logs of
20 to 27 December 2026 answer it for amazon.co.uk.

- `get-orders-history` was called seven times. The first six failed with `signed-out`. Basket calls on the same
  days worked. On 27 December two searches by a headless browser on the same profile, three seconds after the
  failure, were signed in: the saved pages carry the account's greeting.
- The failing call of 27 December was the first call of its server process, so its browser had just read the
  profile. A browser that held old cookies in memory is ruled out.
- The login command was then run with nobody at the machine. Its window opens the order history, the same page.
  It showed the account at once and the command reported a sign-in that nobody had made.
- The next `get-orders-history`, headless, worked. So did one nine minutes later. One thirty-one minutes later
  was refused again.
- The window look of this record was then run once on the profile. The window showed the account in three
  seconds with nothing typed, and the next headless `get-orders-history` worked.
- `get-gift-options` and `set-gift-options`, which enter checkout, failed the same way three times.

So Amazon lets a remembered session browse and fill the basket, and asks for the sign-in again before the pages
it guards more closely. A window on the profile is let through without anybody typing, and after that the
headless browser is let through too, for between nine and thirty-one minutes. The server reported `signed-out` and sent the account holder
to their desk for a session that was good.

Why Amazon lets the window through and not the headless browser was not established. The two differ in their
user agent, which record 4 does not hide. The page the headless browser was given was never saved, so a sign-in
page that moves on by itself after a moment is not ruled out either.

Three ways were weighed.

Starting the headless browser again lost: the evidence shows a fresh headless browser being refused.

Sending the window's user agent from the headless browser lost: it is the disguise record 4 removed.

Doing what the login command did that night is the decision.

## Decision

When a page asks the headless browser for a sign-in, the server closes that browser and opens a visible window on
the profile, on the page the login command opens. It watches it the way the login command does, for up to twenty
seconds. It types nothing and clicks nothing. Then it closes the window.

If the window showed the account, the server does the work once more in a headless browser. If that is refused
again the reply is still `signed-out`, and says the session is good and the login command is not needed.

If the window did not show the account, or could not be opened, the reply is `signed-out` and says that a window
of the server's own was not shown the account either, so the login command is needed.

A robot check is reported as before. No window is opened for it.

The window is opened through the server's call queue, so no other call of that server uses the profile
meanwhile. It is never opened while the checkout window of record 9 is open.

With `diagnostics.savePages` on, the page that asked for the sign-in is saved under the address it ended on.

## Consequences

The account holder is sent to the login command only when a window on their own session is asked to sign in.

A browser window appears on the desktop for a few seconds, with nobody having asked for it, each time Amazon
wants the session shown again. On a machine with no display the window cannot open and the reply is as it was
before.

A call that meets this takes a few seconds longer, and up to twenty more when the session really has ended.

The work is done twice when the first try stops at a sign-in. A sign-in is asked for when a page is opened, which
in every tool comes before any change. If Amazon ended a session between the change and the read that checks it,
and a window then renewed it, `add-to-cart` would add twice. The reply would give the true count.

The pattern is a retry, and a retry hides how often the first try fails. Each look in a window is logged.

This rests on two recoveries on one night. If Amazon stops letting the window through, every such call costs twenty
seconds before the same `signed-out` reply as before.

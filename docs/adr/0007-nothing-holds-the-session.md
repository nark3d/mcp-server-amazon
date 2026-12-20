# 7. Nothing holds the session

Date: 2026-12-20

## Status

Proposed. Amends [record 3](0003-the-session-lives-in-a-browser-profile.md): the profile stays, and how long a
server may keep it changes.

## Context

The session lives in one browser profile, and a browser profile can be open in one browser at a time. Record 3
had the server keep its browser, and so the profile, for five minutes after its last call. Anything else that
wanted the profile in that time was refused.

That was wrong for how the server is used. Each assistant session starts a server of its own. On the day this
was written two were running on one machine. The first to make a call locked the other out for five minutes, and
locked out the login command too. The owner ran the login command and was told to close the app or wait.

The session has to be there whenever a tool is called. Signing in again should only be needed when Amazon ends
the session.

Three ways of getting there were weighed.

Copying the cookies out of the profile into a file that every server reads lost for the reason record 3 gave. A
cookie file is a signed-in session that any program can copy.

One background process that owns the browser, with every server talking to it, would work. It lost for now
because it is a second program to start, watch and stop, and it has to be right before anything else works.

Taking turns with the profile is the decision. It needs no new program.

## Decision

A server takes the profile when a call needs a browser and gives it up ten seconds after its last call. Ten
seconds is long enough for the calls an assistant makes one after another to share a browser, and short enough
that nobody notices the wait.

When the profile is taken, a server waits for it for up to a minute. The login command waits for up to two. Both
look again four times a second. They fail with `profile-in-use` only when the wait runs out.

The lock is given up when the browser process has gone, not when the connection to it closes. The next browser
would otherwise start while the last one still had the profile open.

A lock whose holder is no longer running is taken over.

When a server reports `signed-out` or `robot-check` it closes its browser at once, because the next thing to
happen is the login command.

## Consequences

Two sessions can use the Amazon tools at the same time. Their calls take turns, and a call may wait a few
seconds for the other to finish.

The login command works whenever it is run. At worst it waits for a call in progress.

A browser is started more often than before: once for each burst of calls. That costs a second or two.

Each server paces its own pages. Two servers working at once open pages at twice the rate one would. Sharing the
pacing between them is not done yet.

Nothing tells the account holder that a session is about to end before it does. The first they hear is a
`signed-out` reply.

# 3. The session lives in a browser profile

Date: 2026-12-20

## Status

Proposed

## Context

The original server reads its Amazon session from `amazonCookies.json` in the repository root. The file is a
signed-in session in plain text. Anyone who can read it can use the account, and one `git add -A` publishes it.

The helper that writes the file, `login_and_save_cookies.cjs`, reads `AMAZON_EMAIL` and `AMAZON_PASSWORD` from the
environment and types them into the sign-in page. The password then sits in a shell history or a config file.

Every tool call starts a browser, loads the cookies into it and closes it again.

Three options were weighed.

Keep the cookie file and move it out of the repository. This lost because the session is still a plain-text file
that any program can copy and use on another machine.

Put the cookies in the operating system's keychain. This lost because it needs different code on each platform and
the server would still handle the cookies itself.

Give the server a browser profile of its own and let the account holder sign in to it. This is the decision. The
browser stores the session as it does for any user and the server never reads a cookie.

## Decision

The session is a browser profile in the `profile` folder next to the config file. By default that is
`~/.mcp-server-amazon/profile`, and `MCP_AMAZON_CONFIG` moves both. The folder is in the home folder and not in
`%LOCALAPPDATA%`, because a packaged Windows app gets a private copy of that folder and the server would then
never see the profile the login command signed in to.

The account holder runs the `login` command once. It opens a visible browser window on a page of the configured
marketplace that needs an account, so Amazon shows its own sign-in page. The command types nothing, reads no
credential and no cookie, and only watches for a page that greets a signed-in account. Then it closes the window.
It gives up after 15 minutes or when the window is closed.

The server starts one headless browser on the same profile the first time a tool needs it. Every call gets a
fresh page from that browser, and calls run one at a time through a queue. The browser closes after five idle
minutes and when the client disconnects or the server is told to stop. If it does not close within a short
grace period it is killed, so the profile is never left locked.

The login window and the server use the same launch options apart from showing the window. They are all in
`src/browser/launch-options.ts`. The options that decide how cookies are encrypted have to match, or one could
not read what the other wrote.

Only one process may open the profile. A lock file beside it holds the owner's process id. A lock whose owner
has gone is taken over. Otherwise the server answers `profile-in-use`, and the login command says to close the
Claude app or wait for the idle timeout.

A page that shows a sign-in form fails the call with `signed-out` and a message to run the login command. The
server types nothing into it.

## Consequences

**Breaking.** `amazonCookies.json` is no longer read. An existing user runs `pnpm run login` once.

The login command and the server cannot run at the same moment. The wait is at most the idle timeout.

How the profile's cookies are protected on disk depends on the platform:

- On Windows the browser encrypts them with a key that Windows protects for the signed-in user (DPAPI). Chrome's
  newer app-bound encryption does not apply to a profile outside Chrome's own default folder.
- On macOS and Linux, Puppeteer's default options tell the browser not to use the system keychain, so the
  cookies are in effect protected only by file permissions. The profile folder is created readable by its owner
  alone.

On every platform a program running as the same user can still use the profile. This is a step up from a text
file that works on any machine, and not a defence against malware on the account holder's own computer.

A sign-in made in the visible window was checked to be still there when the headless server opens the profile.
That holds only for cookies with an expiry date. A cookie with none is gone when the window closes, as in any
browser. Both cases are scenarios in `features/session.feature`. Whether amazon.co.uk's sign-in survives this
has to be confirmed in the live run, and the README tells the account holder to tick "Keep me signed in".

The process id in the lock file can in theory be reused by an unrelated program after a crash. The login
command or the server would then wrongly report the profile as in use until that program ends or the lock file
is deleted.

The session singleton in `src/browser/shared-session.ts` exists so the original `cart`, `orders` and `products`
functions can reach the browser. It goes when those functions are rewritten.

`MCP_AMAZON_IDLE_MS` changes the idle timeout. It exists for the behaviour tests.

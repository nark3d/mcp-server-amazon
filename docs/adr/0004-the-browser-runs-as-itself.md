# 4. The browser runs as itself and says what it is

Date: 2026-12-20

## Status

Proposed

## Context

The original server starts its browser with `--no-sandbox`, `--disable-setuid-sandbox` and
`--disable-web-security`. It also disguises the browser: a hard-coded Mac user agent, `navigator.webdriver`
overridden to look unset, `--disable-blink-features=AutomationControlled` and the `--enable-automation` flag
stripped.

The sandbox and the same-origin policy are what stand between a hostile page and the machine. Turning them off
in a browser that holds a signed-in shopping session is the wrong trade.

The disguise is there to get past Amazon's checks for automated access. Amazon's conditions of use discourage
automated access. They reportedly ask software that acts for a person to identify itself with a user agent
token of the form `Agent/[name]`, not to disguise itself and to stop when asked. That wording could not be
checked on amazon.co.uk when this record was written, so it is not quoted here.

Two options were weighed.

Keep the disguise so fewer calls meet a robot check. This lost because it is dishonest towards Amazon, it puts
the account holder's account at risk and it needs constant upkeep as the checks change.

Run the browser as it is and stop when Amazon objects. This is the decision.

## Decision

The browser is started with Puppeteer's default options plus four settings, all in
`src/browser/launch-options.ts`: the profile folder, headless or visible, a pipe for the connection and no
fixed viewport. No flag is added and none of Puppeteer's defaults is removed, so `--enable-automation` stays.

`--no-sandbox` is not used anywhere, and no environment variable turns it on. On Linux CI the sandbox is kept
by installing an AppArmor profile that allows user namespaces for the one Chrome binary the tests use.

The connection is a pipe, so the browser opens no debugging port on localhost.

Each page sends the browser's real user agent, read from the running browser, with ` Agent/mcp-server-amazon`
added to the end. Nothing else in it is changed and no language model is named. The login window and the server
build it the same way.

A page with a robot check fails the call with `robot-check`. The server does not type into it, click it or try
the call again.

No sign-in form is filled in. That is the account holder's job, in the login window.

## Consequences

Amazon can see that the browser is automated and which tool is driving it, and may show a robot check or
refuse a request. The tool then stops and says so. Whether to use the server at all, given Amazon's conditions
of use, is left to whoever installs it, and the README will say so plainly.

The headless browser's real user agent says `HeadlessChrome` where the login window's says `Chrome`. The two
are otherwise the same. The fork does not hide the difference, because hiding it would be the disguise this
record removes. Whether Amazon treats the two as one session has to be confirmed in the live run.

The selectors that recognise a sign-in form and a robot check were written from the original code and from
memory of Amazon's pages. They are covered by unit tests against small examples and need checking against
amazon.co.uk in the live run.

The Linux CI steps for AppArmor and for the virtual display that the login window needs could not be run on
the machine this was built on. They are confirmed by the first CI run.

Pacing and rate limiting are not part of this decision. They belong to a later slice.

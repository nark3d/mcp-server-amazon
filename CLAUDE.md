# CLAUDE.md

Guidance for an AI agent working in this repository.

## What this is

An MCP server over stdio that lets an assistant search Amazon and change the signed-in account holder's basket by
driving a real browser with Puppeteer. Behind config switches it may set gift options and choose a saved delivery
address inside checkout. It never pays. It is a fork of rigwild/mcp-server-amazon.

## Commands

```sh
pnpm install
pnpm lint            # ESLint, every rule an error
pnpm typecheck       # tsc --noEmit
pnpm test            # Vitest unit tests, *.spec.ts beside the code
pnpm test:features   # cucumber, features/*.feature against a local stand-in for Amazon
pnpm build           # tsc to build/
pnpm run login       # visible window for the account holder to sign in
pnpm smoke           # touches real Amazon. Only the account holder runs it
```

## Layout

- `src/config`: the config file, its zod schema and where it lives
- `src/domain`: checked types (ASIN, money, quantity) and the shapes the tools return
- `src/pages`: per page, selectors in order of preference and a pure extractor (HTML in, domain type out)
- `src/browser`: one shared browser on a persistent profile, a call queue, paced and retried page loads
- `src/pacing`: the gap between pages, the hourly cap and `Retry-After`
- `src/basket`: add, remove, clear and the gift tick, each checked by reading the basket before and after
- `src/checkout`: the gate that refuses checkout addresses, gift options, delivery addresses, the checkout window
- `src/diagnostics`: saving the pages the server reads, when the config asks
- `src/tools`: one thin file per MCP tool, the registry that reads the config switches, the guard
- `src/cli`: the login command
- `test`: step definitions, the stand-in for Amazon, fixtures
- `docs/adr`: decision records. `docs/plan`: the plan this work follows. `docs/assets`: the README's pictures

## Rules

- The plan in `docs/plan/0001-prickles-treatment.md` and the Gherkin in `features/` are the specification.
- Test first. A change to behaviour starts with a failing spec or scenario.
- Lint is law: functions of 15 lines, files of 150, three parameters, complexity of 3, no `any`, explicit return
  types, kebab-case file names, no import cycles, no comments and no disabled rules.
- A change to `src/` needs an entry in `CHANGELOG.md` saying what changed and why. CI checks it.
- A significant decision gets a record in `docs/adr`, status Proposed.
- Documents are in the third person and name nobody.
- Never point a test at a real Amazon site. Never add a purchase tool. Never solve or work round a robot check.
  Never add a flag that weakens the browser's sandbox or disguises the browser.
- Pull requests go to `nark3d/mcp-server-amazon`, not to the upstream repository.

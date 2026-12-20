# 2. Settings come from a config file

Date: 2026-12-20

## Status

Proposed

## Context

The original server's settings are constants in `src/config.ts`. Changing one means editing the source and
rebuilding. The marketplace is not a setting at all: it is guessed from whichever cookie comes first and falls
back to amazon.com.

The server needs settings that decide what an assistant is allowed to do. Those have to be easy to read, hard to
get wrong and impossible to change from inside a conversation.

Environment variables were considered. They lost because a set of nested switches reads badly as variables and
because the desktop apps that start MCP servers each have their own way of setting them.

Constants in the source lost because a user should not have to rebuild to turn a switch off.

## Decision

Settings are read from `~/.mcp-server-amazon/config.json`. `MCP_AMAZON_CONFIG` overrides the path.

The file is checked against a zod schema when the server starts. `domain` is required and must be an Amazon
marketplace. Every other setting has a default, and the default is the safe one. Unknown keys are refused, so
`"ordering": { "enable": true }` is an error and not a silently ignored typo.

With no file, or an invalid one, the server still starts and lists the default tools. Every tool call fails with
an MCP error that names the file to create or the setting to fix. Nothing is sent to Amazon.

Tools are registered from the switches. A tool that is switched off is not listed, so the assistant cannot call
it.

`MCP_AMAZON_TEST_ORIGIN` sends the browser to a different address. It exists for the behaviour tests, which
point the server at a local stand-in for Amazon.

## Consequences

**Breaking.** An existing install does nothing until the config file exists. The error says what to put in it.

`clear-cart` is off by default, which is a change for anyone who used it.

The config is read once at start-up. A change needs the server to be restarted.

Anything that can set the server's environment can redirect it with `MCP_AMAZON_TEST_ORIGIN`. Anything with that
access could already replace the server, so this adds no new risk.

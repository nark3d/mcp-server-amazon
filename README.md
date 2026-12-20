# Amazon MCP Server

This server allows you to interact with Amazon's services using the MCP (Model Context Protocol) framework. This lets you use your Amazon account through ChatGPT or Claude AI interfaces.

## Features

- **Product search**: Search for products on Amazon
- **Product details**: Retrieve detailed information about a specific product on Amazon
- **Cart management**: Add items or clear your Amazon cart
- **Orders history**: Retrieve your recent Amazon orders details

## Demo

Simple demo, showcasing a quick product search and purchase.

![Demo GIF video](./demo.gif)

## Full Demo

Another more complex demo with products search, leveraging Claude AI recommendations to compare and make a decision, then purchase.

It showcases how natural and powerful the Amazon MCP integration could be inside a conversation

Video: https://www.youtube.com/watch?v=xas2CLkJDYg

## Install

Install dependencies

```sh
pnpm install
```

Build the project

```sh
pnpm build
```

## Configuration

The server reads its settings from `~/.mcp-server-amazon/config.json`. On Windows that is `%USERPROFILE%\.mcp-server-amazon\config.json`. Set `MCP_AMAZON_CONFIG` to keep it somewhere else.

The only setting it must have is the marketplace:

```json
{ "domain": "amazon.co.uk" }
```

Without this file the server makes no calls to Amazon and every tool says where to create it. Everything else is off until it is turned on:

```json
{
  "domain": "amazon.co.uk",
  "ordering": { "enabled": false },
  "basket": { "allowClear": false },
  "orders": { "enabled": true, "includeDeliveryAddress": false },
  "diagnostics": { "savePages": false }
}
```

`basket.allowClear` adds the `clear-cart` tool. `orders.enabled` set to `false` takes `get-orders-history` away. `ordering.enabled` does nothing yet: there is no purchase tool, and [decision record 1](docs/adr/0001-ordering-is-a-switch-and-no-checkout-is-built.md) says why.

## Signing in

The server keeps its Amazon session in a browser profile of its own, in the `profile` folder next to the config file. The account holder signs in to it once:

```sh
pnpm run login
```

A browser window opens on the marketplace from the config file. The account holder signs in there and deals with any CAPTCHA or one-time code. Ticking "Keep me signed in" matters: a sign-in that Amazon stores only until the browser closes is gone when the window closes. The command types nothing and reads no password. It closes the window once the page shows a signed-in account.

The server and the login window cannot use the profile at the same moment. If the command says the profile is in use, close the Claude app or wait five minutes for the server to close its idle browser.

When Amazon signs the session out, tools that need an account fail with a `signed-out` error and the command has to be run again. Searching works without signing in.

The profile holds a signed-in session. It should be treated like a password and never copied into the repository. Decision records [3](docs/adr/0003-the-session-lives-in-a-browser-profile.md) and [4](docs/adr/0004-the-browser-runs-as-itself.md) say how it is protected and how the browser identifies itself.

## Claude Desktop Integration

Create or update `~/Library/Application Support/Claude/claude_desktop_config.json` with the path to the MCP server.

```json
{
  "mcpServers": {
    "amazon": {
      "command": "node",
      "args": ["/Users/admin/dev/mcp-server-amazon/build/index.js"]
    }
  }
}
```

Restart the Claude Desktop app to apply the changes. You should now see the Amazon MCP server listed in the Claude Desktop app.

|                                  |                                    |
| :------------------------------: | :--------------------------------: |
| ![screenshot](./screenshot.webp) | ![screenshot2](./screenshot2.webp) |

## Troubleshooting

The MCP server logs its output to a file. If you encounter any issues, you can check the log file for more information.

See `~/Library/Logs/Claude/mcp-server-amazon.log`

## License

[The MIT license](./LICENSE)

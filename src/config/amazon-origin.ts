type Environment = Readonly<Record<string, string | undefined>>

/**
 * Where the browser is sent. MCP_AMAZON_TEST_ORIGIN exists so the behaviour
 * tests can point the server at a local stand-in for Amazon.
 */
export function amazonOrigin(domain: string, environment: Environment): string {
  return environment.MCP_AMAZON_TEST_ORIGIN ?? `https://www.${domain}`
}

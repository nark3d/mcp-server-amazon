type Environment = Readonly<Record<string, string | undefined>>

export function amazonOrigin(domain: string, environment: Environment): string {
  return environment.MCP_AMAZON_TEST_ORIGIN ?? `https://www.${domain}`
}

import { dirname, join } from 'node:path'

export function profileDir(configFile: string): string {
  return join(dirname(configFile), 'profile')
}

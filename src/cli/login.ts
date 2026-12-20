import { homedir } from 'node:os'
import { loginCommand } from './login-command.js'

process.exitCode = await loginCommand(process.env, homedir())

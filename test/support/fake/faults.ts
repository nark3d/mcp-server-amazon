import { robotCheckPage } from './account-pages.js'
import { send, serverError, type Handler } from './http.js'

export class Faults {
  answersWithRobotCheck = false
  serverErrorsLeft = 0
  basketShowsItemsAfterMs = 0
  answerDelayMs = 0

  answerOr(usual: Handler): Handler {
    if (this.answersWithRobotCheck) return send(robotCheckPage)
    if (this.serverErrorsLeft <= 0) return usual
    this.serverErrorsLeft -= 1
    return serverError
  }
}

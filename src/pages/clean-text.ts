export const LONGEST_TEXT = 500

const UNSEEN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f​-‏‪-‮⁠-⁤﻿]/g

function cut(text: string): string {
  return text.length > LONGEST_TEXT ? `${text.slice(0, LONGEST_TEXT - 1)}…` : text
}

export function cleanText(raw: string): string {
  return cut(raw.replace(UNSEEN, '').replace(/\s+/g, ' ').trim())
}

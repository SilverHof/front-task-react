import {
  CONTROL_KEYS,
  DIGIT,
  INPUT_WIDTH_OFFSET,
  MAX_INPUT_WIDTH,
  NON_DIGIT,
} from './numeric-input.constants'
import type { KeyboardEvent, Ref } from 'react'

export const assignRef = <T>(ref: Ref<T | null> | undefined, value: T | null) => {
  if (!ref) {
    return
  }

  if (typeof ref === 'function') {
    ref(value)
  } else {
    ref.current = value
  }
}

export const extractDigits = (raw: string) => raw.replace(NON_DIGIT, '')

export const digitsFromNumber = (value: number) => (value === 0 ? '' : String(value))

export const isAllowedKey = (event: KeyboardEvent<HTMLInputElement>) => {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return true
  }

  if (CONTROL_KEYS.has(event.key)) {
    return true
  }

  return /^\d$/.test(event.key)
}

export const groupThousands = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

export const digitCountBefore = (text: string, caretIndex: number) =>
  extractDigits(text.slice(0, caretIndex)).length

export const caretIndexAfterDigits = (formatted: string, digitOffset: number) => {
  if (digitOffset <= 0) {
    return 0
  }

  let digitsSeen = 0

  for (let index = 0; index < formatted.length; index += 1) {
    if (DIGIT.test(formatted[index])) {
      digitsSeen += 1
    }

    if (digitsSeen === digitOffset) {
      return index + 1
    }
  }

  return formatted.length
}

export const applyMax = (digits: string, max?: number) => {
  if (!digits || max === undefined) {
    return digits
  }

  return String(Math.min(Number(digits), max))
}

export const resolveInputWidth = (contentWidth: number, minWidth: number) =>
  Math.min(MAX_INPUT_WIDTH, Math.max(minWidth, contentWidth + INPUT_WIDTH_OFFSET))

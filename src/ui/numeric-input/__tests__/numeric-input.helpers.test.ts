import { createRef } from 'react'
import type { KeyboardEvent } from 'react'

import { DEFAULT_MIN_WIDTH, INPUT_WIDTH_OFFSET, MAX_INPUT_WIDTH } from '../numeric-input.constants'
import {
  applyMax,
  assignRef,
  caretIndexAfterDigits,
  digitCountBefore,
  digitsFromNumber,
  extractDigits,
  groupThousands,
  isAllowedKey,
  resolveInputWidth,
} from '../numeric-input.helpers'

const keyEvent = (
  key: string,
  modifiers: Partial<Pick<KeyboardEvent<HTMLInputElement>, 'ctrlKey' | 'metaKey' | 'altKey'>> = {}
): KeyboardEvent<HTMLInputElement> =>
  ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...modifiers,
  }) as KeyboardEvent<HTMLInputElement>

describe('extractDigits', () => {
  it('keeps digits only', () => {
    expect(extractDigits('1 442abc')).toBe('1442')
    expect(extractDigits('')).toBe('')
  })
})

describe('digitsFromNumber', () => {
  it('returns an empty string for zero', () => {
    expect(digitsFromNumber(0)).toBe('')
  })

  it('returns a digit string for a non-zero value', () => {
    expect(digitsFromNumber(1442)).toBe('1442')
  })
})

describe('groupThousands', () => {
  it('groups digits in threes separated by spaces', () => {
    expect(groupThousands('1442')).toBe('1 442')
    expect(groupThousands('1000000')).toBe('1 000 000')
    expect(groupThousands('12')).toBe('12')
    expect(groupThousands('')).toBe('')
  })
})

describe('digitCountBefore', () => {
  it('counts digits before the caret position', () => {
    expect(digitCountBefore('1 442', 0)).toBe(0)
    expect(digitCountBefore('1 442', 1)).toBe(1)
    expect(digitCountBefore('1 442', 4)).toBe(3)
    expect(digitCountBefore('1 442', 5)).toBe(4)
  })
})

describe('caretIndexAfterDigits', () => {
  it('returns 0 for a zero offset', () => {
    expect(caretIndexAfterDigits('1 442', 0)).toBe(0)
  })

  it('returns the caret index after the Nth digit', () => {
    expect(caretIndexAfterDigits('1 442', 1)).toBe(1)
    expect(caretIndexAfterDigits('1 442', 3)).toBe(4)
    expect(caretIndexAfterDigits('1 442', 4)).toBe(5)
  })

  it('returns the end of the string when offset exceeds digit count', () => {
    expect(caretIndexAfterDigits('12', 5)).toBe(2)
  })
})

describe('applyMax', () => {
  it('does not clamp when max is omitted', () => {
    expect(applyMax('9999')).toBe('9999')
  })

  it('does not change an empty string', () => {
    expect(applyMax('', 100)).toBe('')
  })

  it('clamps the value to max', () => {
    expect(applyMax('150', 100)).toBe('100')
    expect(applyMax('50', 100)).toBe('50')
  })
})

describe('resolveInputWidth', () => {
  it('respects minWidth and offset', () => {
    expect(resolveInputWidth(10, DEFAULT_MIN_WIDTH)).toBe(DEFAULT_MIN_WIDTH)
    expect(resolveInputWidth(100, DEFAULT_MIN_WIDTH)).toBe(100 + INPUT_WIDTH_OFFSET)
  })

  it('does not exceed MAX_INPUT_WIDTH', () => {
    expect(resolveInputWidth(500, DEFAULT_MIN_WIDTH)).toBe(MAX_INPUT_WIDTH)
  })
})

describe('isAllowedKey', () => {
  it('allows digit keys', () => {
    expect(isAllowedKey(keyEvent('5'))).toBe(true)
  })

  it('allows control keys', () => {
    expect(isAllowedKey(keyEvent('Backspace'))).toBe(true)
    expect(isAllowedKey(keyEvent('ArrowLeft'))).toBe(true)
  })

  it('rejects letters and symbols', () => {
    expect(isAllowedKey(keyEvent('a'))).toBe(false)
    expect(isAllowedKey(keyEvent('-'))).toBe(false)
  })

  it('allows any key with modifiers', () => {
    expect(isAllowedKey(keyEvent('a', { ctrlKey: true }))).toBe(true)
    expect(isAllowedKey(keyEvent('v', { metaKey: true }))).toBe(true)
  })
})

describe('assignRef', () => {
  it('assigns an object ref', () => {
    const ref = createRef<HTMLInputElement>()
    const node = document.createElement('input')

    assignRef(ref, node)
    expect(ref.current).toBe(node)

    assignRef(ref, null)
    expect(ref.current).toBeNull()
  })

  it('invokes a callback ref', () => {
    let current: HTMLInputElement | null = null
    const ref = (value: HTMLInputElement | null) => {
      current = value
    }
    const node = document.createElement('input')

    assignRef(ref, node)
    expect(current).toBe(node)
  })

  it('does nothing when ref is undefined', () => {
    expect(() => assignRef(undefined, document.createElement('input'))).not.toThrow()
  })
})

import {
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type Ref,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { DEFAULT_MIN_WIDTH } from './numeric-input.constants'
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
} from './numeric-input.helpers'
import { numericInputStyles } from './numeric-input.styles'

export interface UseNumericInputOptions {
  value: number
  onChange: (value: number) => void
  max?: number
  minWidth?: number
  id?: string
  placeholder?: string
  ariaLabel?: string
  inputRef?: Ref<HTMLInputElement | null>
  measureRef?: Ref<HTMLSpanElement | null>
}

export const useNumericInput = (props: UseNumericInputOptions) => {
  const {
    value,
    onChange,
    max,
    minWidth = DEFAULT_MIN_WIDTH,
    id,
    placeholder = '0',
    ariaLabel,
    inputRef: inputRefProp,
    measureRef: measureRefProp,
  } = props

  const inputId = id ?? useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const pendingCaretOffset = useRef<number | null>(null)

  const [width, setWidth] = useState(minWidth)

  const setInputRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      assignRef(inputRefProp, node)
    },
    [inputRefProp]
  )

  const setMeasureRef = useCallback(
    (node: HTMLSpanElement | null) => {
      measureRef.current = node
      assignRef(measureRefProp, node)
    },
    [measureRefProp]
  )

  const digits = digitsFromNumber(value)
  const displayValue = groupThousands(digits)
  const emphasized = digits.length >= 2
  const measureText = displayValue || placeholder
  const styles = numericInputStyles({ emphasized })

  const commitDigits = useCallback(
    (nextDigits: string, caretOffset: number) => {
      const limited = applyMax(nextDigits, max)
      pendingCaretOffset.current = caretOffset
      onChange(limited === '' ? 0 : Number(limited))
    },
    [max, onChange]
  )

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const { selectionStart, value: raw } = event.target

      commitDigits(extractDigits(raw), digitCountBefore(raw, selectionStart ?? raw.length))
    },
    [commitDigits]
  )

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
    if (!isAllowedKey(event)) {
      event.preventDefault()
    }
  }, [])

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault()

      const input = inputRef.current
      if (!input) {
        return
      }

      const pasted = extractDigits(event.clipboardData.getData('text'))
      if (!pasted) {
        return
      }

      const start = input.selectionStart ?? 0
      const end = input.selectionEnd ?? start
      const digitIndex = digitCountBefore(input.value, start)
      const merged =
        extractDigits(input.value.slice(0, start)) + pasted + extractDigits(input.value.slice(end))

      commitDigits(merged, digitIndex + pasted.length)
    },
    [commitDigits]
  )

  useLayoutEffect(() => {
    const measureNode = measureRef.current
    const input = inputRef.current

    if (measureNode) {
      setWidth(resolveInputWidth(measureNode.offsetWidth, minWidth))
    }

    if (!input || pendingCaretOffset.current === null) {
      return
    }

    const caretIndex = caretIndexAfterDigits(displayValue, pendingCaretOffset.current)

    input.setSelectionRange(caretIndex, caretIndex)
    pendingCaretOffset.current = null
  }, [displayValue, measureText, minWidth])

  return {
    inputId,
    setInputRef,
    setMeasureRef,
    displayValue,
    measureText,
    width,
    minWidth,
    placeholder,
    ariaLabel,
    emphasized,
    styles,
    handleChange,
    handleKeyDown,
    handlePaste,
  }
}

import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef, useState } from 'react'

import { DEFAULT_MIN_WIDTH } from '../numeric-input.constants'
import { useNumericInput, type UseNumericInputOptions } from '../use-numeric-input'

const mockOffsetWidth = (width: number) => {
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get() {
      return width
    },
  })
}

const NumericInputHarness = ({
  onChange: onChangeProp,
  inputRef,
  measureRef,
  ...options
}: UseNumericInputOptions) => {
  const [internalValue, setInternalValue] = useState(options.value)
  const isControlled = onChangeProp !== undefined
  const value = isControlled ? options.value : internalValue
  const onChange = onChangeProp ?? setInternalValue

  const hook = useNumericInput({
    ...options,
    value,
    onChange,
    inputRef,
    measureRef,
  })

  return (
    <div>
      <span ref={hook.setMeasureRef} data-testid="measure">
        {hook.measureText}
      </span>
      <input
        data-testid="input"
        ref={hook.setInputRef}
        value={hook.displayValue}
        onChange={hook.handleChange}
        onKeyDown={hook.handleKeyDown}
        onPaste={hook.handlePaste}
        style={{ width: `${hook.width}px`, minWidth: `${hook.minWidth}px` }}
      />
      <output data-testid="emphasized">{String(hook.emphasized)}</output>
    </div>
  )
}

describe('useNumericInput', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('formats the value with thousand separators', () => {
    render(<NumericInputHarness value={1442} onChange={vi.fn()} />)

    expect(screen.getByTestId('input')).toHaveValue('1 442')
    expect(screen.getByTestId('measure')).toHaveTextContent('1 442')
  })

  it('shows placeholder text in the measure span when value is zero', () => {
    render(<NumericInputHarness value={0} onChange={vi.fn()} placeholder="0" />)

    expect(screen.getByTestId('input')).toHaveValue('')
    expect(screen.getByTestId('measure')).toHaveTextContent('0')
  })

  it('enables emphasized state with two or more digits', () => {
    const { rerender } = render(<NumericInputHarness value={1} onChange={vi.fn()} />)
    expect(screen.getByTestId('emphasized')).toHaveTextContent('false')

    rerender(<NumericInputHarness value={12} onChange={vi.fn()} />)
    expect(screen.getByTestId('emphasized')).toHaveTextContent('true')
  })

  it('calls onChange with a number when digits are entered', () => {
    const onChange = vi.fn()

    render(<NumericInputHarness value={0} onChange={onChange} />)

    const input = screen.getByTestId('input')
    fireEvent.change(input, { target: { value: '5', selectionStart: 1 } })

    expect(onChange).toHaveBeenCalledWith(5)
  })

  it('ignores non-digit characters on change', () => {
    const onChange = vi.fn()

    render(<NumericInputHarness value={12} onChange={onChange} />)

    const input = screen.getByTestId('input')
    fireEvent.change(input, { target: { value: '12a3', selectionStart: 4 } })

    expect(onChange).toHaveBeenCalledWith(123)
  })

  it('applies max on input', () => {
    const onChange = vi.fn()

    render(<NumericInputHarness value={0} max={100} onChange={onChange} />)

    fireEvent.change(screen.getByTestId('input'), {
      target: { value: '999', selectionStart: 3 },
    })

    expect(onChange).toHaveBeenCalledWith(100)
  })

  it('returns 0 when the field is cleared', () => {
    const onChange = vi.fn()

    render(<NumericInputHarness value={42} onChange={onChange} />)

    fireEvent.change(screen.getByTestId('input'), {
      target: { value: '', selectionStart: 0 },
    })

    expect(onChange).toHaveBeenCalledWith(0)
  })

  it('pastes digits only from the clipboard', () => {
    const onChange = vi.fn()

    render(<NumericInputHarness value={12} onChange={onChange} />)

    const input = screen.getByTestId('input') as HTMLInputElement
    input.setSelectionRange(2, 2)

    const clipboardData = {
      getData: () => 'ab34cd',
    }

    fireEvent.paste(input, { clipboardData })

    expect(onChange).toHaveBeenCalledWith(1234)
  })

  it('forwards inputRef and measureRef', () => {
    const inputRef = createRef<HTMLInputElement>()
    const measureRef = createRef<HTMLSpanElement>()

    render(
      <NumericInputHarness
        value={0}
        onChange={vi.fn()}
        inputRef={inputRef}
        measureRef={measureRef}
      />
    )

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
    expect(measureRef.current).toBeInstanceOf(HTMLSpanElement)
  })

  it('updates width based on measure offsetWidth', async () => {
    mockOffsetWidth(80)

    render(<NumericInputHarness value={1442} onChange={vi.fn()} minWidth={DEFAULT_MIN_WIDTH} />)

    const input = screen.getByTestId('input')

    await act(async () => {
      await Promise.resolve()
    })

    expect(input).toHaveStyle({ width: `${80 + 28}px` })
  })

  it('restores caret position after a change', async () => {
    const ControlledHarness = () => {
      const [value, setValue] = useState(0)
      const hook = useNumericInput({ value, onChange: setValue })

      return (
        <input
          data-testid="input"
          ref={hook.setInputRef}
          value={hook.displayValue}
          onChange={hook.handleChange}
        />
      )
    }

    render(<ControlledHarness />)

    const input = screen.getByTestId('input') as HTMLInputElement

    fireEvent.change(input, { target: { value: '1', selectionStart: 1 } })

    await act(async () => {
      await Promise.resolve()
    })

    expect(input.selectionStart).toBe(1)
  })
})

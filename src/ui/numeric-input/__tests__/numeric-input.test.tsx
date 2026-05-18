import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'

import { DEFAULT_MIN_WIDTH } from '../numeric-input.constants'
import { NumericInput } from '../numeric-input'

describe('NumericInput', () => {
  const setup = (initialValue = 0) => {
    const onChange = vi.fn()
    const view = render(
      <NumericInput value={initialValue} onChange={onChange} ariaLabel="Amount" />
    )

    return {
      onChange,
      input: screen.getByRole('textbox', { name: 'Amount' }),
      ...view,
    }
  }

  it('renders a formatted value', () => {
    const { input } = setup(1442)
    expect(input).toHaveValue('1 442')
  })

  it('shows placeholder when value is zero', () => {
    const { input } = setup(0)
    expect(input).toHaveAttribute('placeholder', '0')
    expect(input).toHaveValue('')
  })

  it('uses type text and inputMode numeric', () => {
    const { input } = setup()
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('inputMode', 'numeric')
  })

  it('calls onChange with a number on input', async () => {
    const user = userEvent.setup()
    const { input, onChange } = setup(0)

    await user.type(input, '7')

    expect(onChange).toHaveBeenCalledWith(7)
  })

  it('rejects letter keys from the keyboard', async () => {
    const user = userEvent.setup()
    const { input, onChange } = setup(12)

    await user.type(input, 'a')

    expect(onChange).not.toHaveBeenCalledWith(expect.any(Number))
    expect(input).toHaveValue('12')
  })

  it('applies max', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<NumericInput value={0} onChange={onChange} max={99} ariaLabel="Limited" />)
    const input = screen.getByRole('textbox', { name: 'Limited' })

    await user.type(input, '150')

    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1]
    expect(lastCall?.[0]).toBeLessThanOrEqual(99)
  })

  it('pastes digits only', async () => {
    const user = userEvent.setup()
    const { input, onChange } = setup(12)

    await user.click(input)
    await user.paste('x34y')

    expect(onChange).toHaveBeenCalledWith(1234)
  })

  it('renders label linked to the input', () => {
    render(<NumericInput value={0} onChange={vi.fn()} label="Amount" id="amount" />)

    const label = screen.getByText('Amount')
    const input = screen.getByLabelText('Amount')

    expect(label).toHaveAttribute('for', 'amount')
    expect(input).toHaveAttribute('id', 'amount')
  })

  it('renders afterInputContent', () => {
    render(<NumericInput value={0} onChange={vi.fn()} afterInputContent={<span>USD</span>} />)

    expect(screen.getByText('USD')).toBeInTheDocument()
  })

  it('forwards inputRef', () => {
    const inputRef = createRef<HTMLInputElement>()

    render(<NumericInput value={0} onChange={vi.fn()} inputRef={inputRef} />)

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
  })

  it('forwards measureRef', () => {
    const measureRef = createRef<HTMLSpanElement>()

    const { container } = render(
      <NumericInput value={1442} onChange={vi.fn()} measureRef={measureRef} />
    )

    expect(measureRef.current).toBeInstanceOf(HTMLSpanElement)
    expect(measureRef.current?.textContent).toBe('1 442')
    expect(container.querySelector('[aria-hidden]')).toBe(measureRef.current)
  })

  it('applies emphasized styles with two or more digits', () => {
    const { rerender } = render(<NumericInput value={1} onChange={vi.fn()} />)
    expect(screen.getByRole('textbox')).toHaveClass('border-[#cfcadf]')

    rerender(<NumericInput value={12} onChange={vi.fn()} />)
    expect(screen.getByRole('textbox')).toHaveClass('border-[#3d06d7]')
  })

  it('applies minWidth in styles', () => {
    render(<NumericInput value={0} onChange={vi.fn()} minWidth={100} />)

    expect(screen.getByRole('textbox')).toHaveStyle({ minWidth: '100px' })
  })

  it('calls onFocus and onBlur', async () => {
    const user = userEvent.setup()
    const onFocus = vi.fn()
    const onBlur = vi.fn()

    render(<NumericInput value={0} onChange={vi.fn()} onFocus={onFocus} onBlur={onBlur} />)
    const input = screen.getByRole('textbox')

    await user.click(input)
    expect(onFocus).toHaveBeenCalled()

    await user.tab()
    expect(onBlur).toHaveBeenCalled()
  })

  it('works as a controlled component', async () => {
    const user = userEvent.setup()

    const Controlled = () => {
      const [value, setValue] = useState(0)
      return <NumericInput value={value} onChange={setValue} ariaLabel="Controlled" />
    }

    render(<Controlled />)
    const input = screen.getByRole('textbox', { name: 'Controlled' })

    await user.type(input, '99')

    expect(input).toHaveValue('99')
  })

  it('disables the input when disabled is set', () => {
    render(<NumericInput value={0} onChange={vi.fn()} disabled />)
    expect(screen.getByRole('textbox')).toBeDisabled()
  })

  it('forwards additional HTML attributes', () => {
    render(<NumericInput value={0} onChange={vi.fn()} data-testid="custom-input" />)
    expect(screen.getByTestId('custom-input')).toBeInTheDocument()
  })

  it('sets width minWidth to at least DEFAULT_MIN_WIDTH', () => {
    render(<NumericInput value={0} onChange={vi.fn()} />)
    expect(screen.getByRole('textbox')).toHaveStyle({ minWidth: `${DEFAULT_MIN_WIDTH}px` })
  })
})

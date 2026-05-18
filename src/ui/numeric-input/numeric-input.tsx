import type { InputHTMLAttributes, ReactNode, Ref } from 'react'

import { useNumericInput } from './use-numeric-input'

export interface NumericInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type' | 'ref'
> {
  value: number
  onChange: (value: number) => void
  label?: string
  afterInputContent?: ReactNode
  max?: number
  minWidth?: number
  ariaLabel?: string
  inputRef?: Ref<HTMLInputElement | null>
  measureRef?: Ref<HTMLSpanElement | null>
}

export const NumericInput = ({
  value,
  onChange,
  label,
  afterInputContent,
  max,
  minWidth,
  id,
  className,
  placeholder,
  ariaLabel,
  inputRef,
  measureRef,
  disabled,
  onFocus,
  onBlur,
  ...rest
}: NumericInputProps) => {
  const {
    inputId,
    setInputRef,
    setMeasureRef,
    displayValue,
    measureText,
    width,
    minWidth: resolvedMinWidth,
    placeholder: resolvedPlaceholder,
    ariaLabel: resolvedAriaLabel,
    styles,
    handleChange,
    handleKeyDown,
    handlePaste,
  } = useNumericInput({
    value,
    onChange,
    max,
    minWidth,
    id,
    placeholder,
    ariaLabel,
    inputRef,
    measureRef,
  })

  const field = (
    <div className={styles.root({ className })}>
      <span ref={setMeasureRef} className={styles.measure()} aria-hidden>
        {measureText}
      </span>
      <input
        {...rest}
        ref={setInputRef}
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        disabled={disabled}
        value={displayValue}
        placeholder={resolvedPlaceholder}
        {...(resolvedAriaLabel ? { 'aria-label': resolvedAriaLabel } : {})}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onFocus={onFocus}
        onBlur={onBlur}
        className={styles.field()}
        style={{ width: `${width}px`, minWidth: `${resolvedMinWidth}px` }}
      />
    </div>
  )

  const control = afterInputContent ? (
    <div className={styles.row()}>
      {field}
      <span className={styles.suffix()}>{afterInputContent}</span>
    </div>
  ) : (
    field
  )

  if (!label) {
    return control
  }

  return (
    <div className={styles.wrapper()}>
      <label htmlFor={inputId} className={styles.label()}>
        {label}
      </label>
      {control}
    </div>
  )
}

import { tv } from 'tailwind-variants/lite'

export const numericInputStyles = tv({
  slots: {
    wrapper: 'inline-flex flex-col gap-1',
    label: 'block text-sm font-bold tracking-wide text-[#21165b]',
    row: 'flex items-center gap-2',
    suffix: 'text-gray-600',
    root: 'relative inline-flex items-center',
    measure:
      'pointer-events-none absolute invisible whitespace-pre text-base leading-none font-normal tracking-normal',
    field: [
      'box-border h-11 cursor-text rounded-md border-2 bg-white',
      'pl-[0.7rem] pr-3 text-left text-base leading-none font-normal outline-none',
      'placeholder:text-[#b7addf]',
    ],
  },
  variants: {
    emphasized: {
      true: {
        field: 'border-[#3d06d7] text-[#3d06d7]',
      },
      false: {
        field: 'border-[#cfcadf] text-[#cfcadf]',
      },
    },
  },
  defaultVariants: {
    emphasized: false,
  },
})

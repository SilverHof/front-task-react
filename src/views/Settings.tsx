import { Link } from 'react-router-dom'
import { useStore } from '@/store'
import { NumericInput } from '@/ui/numeric-input'

export default function Settings() {
  const minimumAgeInMonths = useStore((state) => state.minimumAgeInMonths)
  const setMinimumAgeInMonths = useStore((state) => state.setMinimumAgeInMonths)

  return (
    <div className="flex flex-col gap-4">
      <Link to="/" className="text-violet-600 hover:underline text-sm">
        &larr; Back
      </Link>

      <h1 className="text-xl font-bold text-gray-700">Settings</h1>

      <NumericInput
        value={minimumAgeInMonths}
        onChange={(value) => setMinimumAgeInMonths(value)}
        placeholder="0"
        label="MINIMUM AGE"
        afterInputContent="months"
      />
    </div>
  )
}

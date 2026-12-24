import { SearchInput } from '@/components/ui'

export interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onClear: () => void
  placeholder?: string
  inputSize?: 'md' | 'lg'
  resultCount?: number
  totalCount?: number
}

export function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = 'Search by company name, previous name, or CIN...',
  inputSize = 'lg',
  resultCount,
  totalCount,
}: SearchBarProps) {
  return (
    <div className="flex flex-col gap-2">
      <SearchInput
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onClear={onClear}
        inputSize={inputSize}
        placeholder={placeholder}
        aria-label="Search companies by name, previous name, or CIN"
        className="w-full"
      />
      {typeof resultCount === 'number' && typeof totalCount === 'number' && (
        <p className="text-xs text-slate-500">
          Showing{' '}
          <span className="font-semibold text-slate-900">{resultCount}</span> of{' '}
          <span className="font-semibold text-slate-900">{totalCount}</span>{' '}
          registered companies
        </p>
      )}
    </div>
  )
}

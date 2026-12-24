import { Search, X } from 'lucide-react'
import type { InputHTMLAttributes } from 'react'

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  onClear?: () => void
  inputSize?: 'md' | 'lg'
}

export function SearchInput({
  value,
  onClear,
  inputSize = 'md',
  className = '',
  placeholder = 'Search companies...',
  ...props
}: SearchInputProps) {
  const hasValue = Boolean(value)
  const sizeClasses =
    inputSize === 'lg'
      ? 'py-3.5 pr-11 pl-11 text-base rounded-xl'
      : 'py-2.5 pr-9 pl-9 text-sm rounded-lg'
  const iconSize = inputSize === 'lg' ? 'h-5 w-5 left-3.5' : 'h-4 w-4 left-3'

  return (
    <div className={`relative ${className}`}>
      <Search
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-[#8f579a] ${iconSize}`}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        className={`w-full border border-slate-300 bg-white text-slate-900 shadow-sm placeholder:text-slate-400 transition-all hover:border-slate-400 focus:border-[#a65fb5] focus:outline-none focus:ring-4 focus:ring-[#a65fb5]/10 ${sizeClasses}`}
        {...props}
      />
      {hasValue && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a65fb5]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

import { FilterX, X } from 'lucide-react'
import { Button } from '@/components/ui'
import type { CompanyStatus } from '@/types/company'

export interface SearchFiltersProps {
  query?: string
  onClearQuery?: () => void
  selectedState: string
  onStateChange: (state: string) => void
  availableStates: string[]
  selectedStatus: CompanyStatus | ''
  onStatusChange: (status: CompanyStatus | '') => void
  availableStatuses: CompanyStatus[]
  onClearAll?: () => void
}

export function SearchFilters({
  query = '',
  onClearQuery,
  selectedState,
  onStateChange,
  availableStates,
  selectedStatus,
  onStatusChange,
  availableStatuses,
  onClearAll,
}: SearchFiltersProps) {
  const trimmedQuery = query.trim()
  const hasFilters = Boolean(selectedState || selectedStatus)
  const hasAnyActive = Boolean(trimmedQuery || hasFilters)

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5 text-xs font-medium text-slate-700 sm:flex-none">
          State
          <select
            value={selectedState}
            onChange={(event) => onStateChange(event.target.value)}
            aria-label="Filter by state"
            className="min-w-[190px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-[#a65fb5] focus:outline-none focus:ring-2 focus:ring-[#a65fb5]/15"
          >
            <option value="">All States</option>
            {availableStates.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-1 flex-col gap-1.5 text-xs font-medium text-slate-700 sm:flex-none">
          Company Status
          <select
            value={selectedStatus}
            onChange={(event) =>
              onStatusChange(event.target.value as CompanyStatus | '')
            }
            aria-label="Filter by company status"
            className="min-w-[190px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-slate-400 focus:border-[#a65fb5] focus:outline-none focus:ring-2 focus:ring-[#a65fb5]/15"
          >
            <option value="">All Statuses</option>
            {availableStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        {hasAnyActive && onClearAll && (
          <Button
            variant="ghost"
            size="md"
            onClick={onClearAll}
            className="self-start sm:self-end"
          >
            <FilterX className="h-4 w-4" aria-hidden="true" />
            {trimmedQuery ? 'Clear Search & Filters' : 'Clear Filters'}
          </Button>
        )}
      </div>

      {hasAnyActive && (
        <div
          className="flex flex-wrap items-center gap-2 pt-1"
          aria-label="Active filters"
        >
          <span className="text-xs font-medium text-slate-500">Active:</span>

          {trimmedQuery && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#eadced] bg-[#fcf7fd] py-1 pr-1.5 pl-2.5 text-xs font-medium text-[#70417b]">
              Search: &ldquo;{trimmedQuery}&rdquo;
              {onClearQuery && (
                <button
                  type="button"
                  onClick={onClearQuery}
                  aria-label={`Remove search filter ${trimmedQuery}`}
                  className="cursor-pointer rounded-full p-0.5 text-[#875193] hover:bg-[#f0e2f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a65fb5]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </span>
          )}

          {selectedState && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 py-1 pr-1.5 pl-2.5 text-xs font-medium text-slate-800">
              State: {selectedState}
              <button
                type="button"
                onClick={() => onStateChange('')}
                aria-label={`Remove state filter ${selectedState}`}
                className="cursor-pointer rounded-full p-0.5 text-slate-600 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a65fb5]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}

          {selectedStatus && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 py-1 pr-1.5 pl-2.5 text-xs font-medium text-slate-800">
              Status: {selectedStatus}
              <button
                type="button"
                onClick={() => onStatusChange('')}
                aria-label={`Remove status filter ${selectedStatus}`}
                className="cursor-pointer rounded-full p-0.5 text-slate-600 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a65fb5]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  )
}

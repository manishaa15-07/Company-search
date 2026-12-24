import { useCallback, useMemo, useState } from 'react'
import {
  createCompanySearchEngine,
  isQueryTooShort,
  type CompanySearchResult,
} from '@/lib/search'
import type { Company, CompanyStatus } from '@/types/company'

export interface UseCompanySearchResult {
  query: string
  setQuery: (value: string) => void
  results: CompanySearchResult[]
  isQueryTooShort: boolean
  selectedState: string
  setSelectedState: (state: string) => void
  selectedStatus: CompanyStatus | ''
  setSelectedStatus: (status: CompanyStatus | '') => void
  availableStates: string[]
  availableStatuses: CompanyStatus[]
  hasActiveFilters: boolean
  clearSearch: () => void
  clearFilters: () => void
  resetAll: () => void
}

export function useCompanySearch(companies: Company[]): UseCompanySearchResult {
  const [query, setQuery] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<CompanyStatus | ''>('')

  // Initialize the Fuse.js index only when the company dataset changes.
  const searchEngine = useMemo(
    () => createCompanySearchEngine(companies),
    [companies],
  )

  // Dynamically derive unique sorted state options from loaded companies.
  const availableStates = useMemo(() => {
    const states = new Set<string>()
    for (const company of companies) {
      if (company.state) {
        states.add(company.state)
      }
    }
    return Array.from(states).sort((a, b) => a.localeCompare(b))
  }, [companies])

  // Dynamically derive unique sorted status options from loaded companies.
  const availableStatuses = useMemo(() => {
    const statuses = new Set<CompanyStatus>()
    for (const company of companies) {
      if (company.status) {
        statuses.add(company.status)
      }
    }
    return Array.from(statuses).sort((a, b) => a.localeCompare(b))
  }, [companies])

  // Derived only from the current query and filters, so nothing can go stale.
  const results = useMemo<CompanySearchResult[]>(
    () =>
      searchEngine.search(query, {
        state: selectedState || undefined,
        status: selectedStatus || undefined,
      }),
    [query, searchEngine, selectedState, selectedStatus],
  )

  const clearSearch = useCallback(() => {
    setQuery('')
  }, [])

  const clearFilters = useCallback(() => {
    setSelectedState('')
    setSelectedStatus('')
  }, [])

  const resetAll = useCallback(() => {
    setQuery('')
    setSelectedState('')
    setSelectedStatus('')
  }, [])

  const hasActiveFilters = Boolean(selectedState || selectedStatus)

  return {
    query,
    setQuery,
    results,
    isQueryTooShort: isQueryTooShort(query),
    selectedState,
    setSelectedState,
    selectedStatus,
    setSelectedStatus,
    availableStates,
    availableStatuses,
    hasActiveFilters,
    clearSearch,
    clearFilters,
    resetAll,
  }
}

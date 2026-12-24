import {
  AlertCircle,
  RefreshCw,
  Search,
  SearchX,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { CompanyCard, CompanyCardSkeleton } from '@/components/company'
import { AppHeader } from '@/components/layout/AppHeader'
import { SearchBar, SearchFilters } from '@/components/search'
import { Button, Card, EmptyState } from '@/components/ui'
import { useCompanySearch } from '@/hooks'
import { loadCompanies } from '@/lib/companyData'
import { MIN_QUERY_LENGTH } from '@/lib/search'
import type { Company } from '@/types/company'

const SAMPLE_SEARCHES = [
  { label: 'Chandika Textiles', query: 'Chandika Textiles' },
  { label: 'Everline Foods Pvt Ltd (previous name)', query: 'Everline Foods Pvt Ltd' },
  { label: 'U91543WB1991PTC100411 (CIN)', query: 'U91543WB1991PTC100411' },
  { label: 'Manthan Logistics Private Limited', query: 'Manthan Logistics Private Limited' },
]

export function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  const handleRetry = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadToken((prev) => prev + 1)
  }, [])

  useEffect(() => {
    let active = true

    loadCompanies('/data/companies.csv')
      .then((result) => {
        if (!active) return
        setCompanies(result.companies)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error
            ? err.message
            : 'The company dataset could not be loaded.',
        )
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [reloadToken])

  const {
    query,
    setQuery,
    results,
    isQueryTooShort,
    selectedState,
    setSelectedState,
    selectedStatus,
    setSelectedStatus,
    availableStates,
    availableStatuses,
    hasActiveFilters,
    clearSearch,
    resetAll,
  } = useCompanySearch(companies)

  const hasActiveSearchOrFilter = Boolean(query.trim()) || hasActiveFilters

  return (
    <div className="min-h-screen bg-white">
      <AppHeader
        title="FileSure"
        subtitle="Company Explorer"
        actions={
          !isLoading && !error ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {companies.length} records
            </span>
          ) : undefined
        }
      />

      <main id="main" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-4xl pb-10 pt-14 text-center sm:pb-12 sm:pt-20">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#eadced] bg-[#fcf8fd] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#875093]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a65fb5]" /> Indian company directory
          </div>
          <h1 className="text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#19151c] sm:text-5xl lg:text-[3.5rem]">
            Find the company.<br className="hidden sm:block" /> Know the details.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Search company records by registered name, CIN, or previous name. Refine your results by state and company status.
          </p>

          <div className="mx-auto mt-9 max-w-3xl text-left">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
              <span className="rounded-md bg-[#f4eaf6] px-2.5 py-1 text-[#794484]">Companies</span>
              <span className="text-slate-400">Search by name or identification number</span>
            </div>
            <SearchBar
              value={query}
              onChange={setQuery}
              onClear={clearSearch}
              inputSize="lg"
              resultCount={hasActiveSearchOrFilter && !isQueryTooShort && !isLoading && !error ? results.length : undefined}
              totalCount={hasActiveSearchOrFilter && !isQueryTooShort && !isLoading && !error ? companies.length : undefined}
            />
            {!isLoading && !error && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">Refine your search</span>
                  <span className="text-xs text-slate-400">Optional filters</span>
                </div>
                <SearchFilters
                  query={query}
                  onClearQuery={clearSearch}
                  selectedState={selectedState}
                  onStateChange={setSelectedState}
                  availableStates={availableStates}
                  selectedStatus={selectedStatus}
                  onStatusChange={setSelectedStatus}
                  availableStatuses={availableStatuses}
                  onClearAll={resetAll}
                />
              </div>
            )}
          </div>

          {!isLoading && !error && !hasActiveSearchOrFilter && (
            <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs text-slate-500">
              <span className="mr-1 font-medium text-slate-600">Try searching</span>
              {SAMPLE_SEARCHES.map((sample) => (
                <button
                  key={sample.query}
                  type="button"
                  onClick={() => setQuery(sample.query)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600 transition hover:border-[#c99bd2] hover:bg-[#fcf7fd] hover:text-[#794484] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a65fb5]"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          )}
        </section>

        <section id="results" aria-live="polite" aria-label="Search results" className="scroll-mt-28 border-t border-slate-200 pt-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#95629e]">Company directory</p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#19151c]">{hasActiveSearchOrFilter ? 'Search results' : 'Explore company records'}</h2>
            </div>
            {!isLoading && !error && !isQueryTooShort && (
              <p className="text-sm text-slate-500">{hasActiveSearchOrFilter ? `${results.length} matching ${results.length === 1 ? 'company' : 'companies'}` : `${companies.length} companies in the dataset`}</p>
            )}
          </div>
          {isLoading ? (
            <CompanyCardSkeleton count={4} />
          ) : error ? (
            <Card className="p-6">
              <EmptyState
                icon={<AlertCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />}
                title="Company data couldn't be loaded"
                description={error}
                action={<Button variant="primary" size="sm" onClick={handleRetry}><RefreshCw className="h-4 w-4" aria-hidden="true" />Retry</Button>}
              />
            </Card>
          ) : isQueryTooShort ? (
            <EmptyState
              icon={<Search className="h-5 w-5" aria-hidden="true" />}
              title="Keep typing to search"
              description={`Enter at least ${MIN_QUERY_LENGTH} letters or numbers of a company name, previous name, or CIN.`}
            />
          ) : results.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
              title="No matching companies found"
              description="Try a different spelling, search by CIN or previous name, or clear your active filters."
              action={<Button variant="secondary" size="sm" onClick={resetAll}>Clear search and filters</Button>}
            />
          ) : (
            <div className="space-y-3">
              {results.map(({ company, matchReason }) => (
                <CompanyCard key={company.companyNumber} company={company} matchReason={matchReason} />
              ))}
            </div>
          )}
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-[#faf9fb]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>FileSure Company Explorer · Built for company record discovery</span>
          <span>Dataset contains fictional company records for this assignment.</span>
        </div>
      </footer>
    </div>
  )
}

export default App

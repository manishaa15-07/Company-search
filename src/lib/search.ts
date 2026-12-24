import Fuse, { type FuseResultMatch, type IFuseOptions } from 'fuse.js'
import type { Company, CompanyStatus } from '@/types/company'

export type MatchTier = 1 | 2 | 3 | 4 | 5 | 6

/** Shorter queries (counting letters and digits only) match almost everything. */
export const MIN_QUERY_LENGTH = 2

/** Mid-word substrings are only meaningful from this length. */
const MIN_MID_WORD_LENGTH = 3

/** Typo tolerance on very short queries returns mostly noise. */
const MIN_FUZZY_LENGTH = 4

/** A name, or the start of one, with at most this many typos is a close match. */
const MAX_NAME_TYPOS = 2
const MIN_CLOSE_MATCH_LENGTH = 8

export interface CompanySearchResult {
  company: Company
  score: number
  matches: readonly FuseResultMatch[]
  matchReason?: string
  matchTier?: MatchTier
}

export interface CompanySearchOptions {
  limit?: number
  state?: string
  status?: CompanyStatus
}

const DEFAULT_COMPANY_FUSE_OPTIONS: IFuseOptions<Company> = {
  includeScore: true,
  includeMatches: true,
  ignoreLocation: true,
  minMatchCharLength: 1,
  threshold: 0.32,
  keys: [
    { name: 'name', weight: 0.45 },
    { name: 'oldName', weight: 0.25 },
    { name: 'companyNumber', weight: 0.2 },
  ],
}

const KEY_LABELS: Record<string, string> = {
  name: 'Fuzzy match: company name',
  oldName: 'Fuzzy match: previous name',
  companyNumber: 'Fuzzy match: CIN',
}

const KEY_PRIORITY = ['companyNumber', 'name', 'oldName']

/** Normalize text for reliable exact/partial comparisons across punctuation & spacing. */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function searchableLength(value: string): number {
  return [...normalizeSearchText(value).replace(/ /g, '')].length
}

/** True for non-empty input that is too short to search. Empty input is not "too short". */
export function isQueryTooShort(query: string): boolean {
  return query.trim() !== '' && searchableLength(query) < MIN_QUERY_LENGTH
}

/**
 * Scores a partial name match, or returns null if there is none. Lower is better:
 * start of the name, then start of a later word, then inside a word.
 */
function partialNameScore(name: string, query: string): number | null {
  if (name.startsWith(query)) return 0.01
  if (name.includes(` ${query}`)) return 0.02
  if (searchableLength(query) >= MIN_MID_WORD_LENGTH && name.includes(query)) {
    return 0.05
  }
  return null
}

/** Edit distance where swapping two adjacent characters counts as one typo. */
function editDistance(a: string, b: string): number {
  let beforeLast: number[] = []
  let last = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        row[j] = Math.min(row[j], beforeLast[j - 2] + 1)
      }
    }
    beforeLast = last
    last = row
  }
  return last[b.length]
}

/** Fewest typos between the query and any similarly long start of the name. */
function prefixDistance(query: string, name: string): number {
  let best = Infinity
  const longest = Math.min(name.length, query.length + MAX_NAME_TYPOS)
  for (let end = query.length - MAX_NAME_TYPOS; end <= longest; end++) {
    best = Math.min(best, editDistance(query, name.slice(0, end)))
  }
  return best
}

/** Records whose registered or previous name starts closest to a misspelled query. */
function findCloseNameMatches(
  indexed: IndexedCompany[],
  query: string,
): CompanySearchResult[] {
  if (query.length < MIN_CLOSE_MATCH_LENGTH) return []

  let best = MAX_NAME_TYPOS
  let hits: CompanySearchResult[] = []

  for (const { company, normalizedName, normalizedOldName } of indexed) {
    const nameDistance = prefixDistance(query, normalizedName)
    const oldDistance = prefixDistance(query, normalizedOldName)
    const distance = Math.min(nameDistance, oldDistance)
    if (distance > best) continue
    if (distance < best) {
      best = distance
      hits = []
    }
    const isRegistered = nameDistance <= oldDistance
    hits.push({
      company,
      score: isRegistered ? 0 : 0.01,
      matches: [],
      matchTier: 6,
      matchReason: isRegistered
        ? 'Close match: company name'
        : 'Close match: previous name',
    })
  }
  return hits
}

function deriveFuzzyMatchReason(
  matches: readonly FuseResultMatch[],
): string {
  if (matches.length === 0) return 'Approximate match'

  const matchedKeys = new Set(matches.map((match) => String(match.key)))
  for (const key of KEY_PRIORITY) {
    if (matchedKeys.has(key)) {
      return KEY_LABELS[key]
    }
  }
  return 'Approximate match'
}

export function createSearchIndex<T>(
  items: T[],
  options: IFuseOptions<T>,
): Fuse<T> {
  return new Fuse(items, {
    threshold: 0.32,
    ignoreLocation: true,
    ...options,
  })
}

export interface CompanySearchEngine {
  search: (query: string, options?: CompanySearchOptions) => CompanySearchResult[]
  getCount: () => number
}

function matchesFilters(
  company: Company,
  options?: CompanySearchOptions,
): boolean {
  if (options?.state && company.state !== options.state) {
    return false
  }
  if (options?.status && company.status !== options.status) {
    return false
  }
  return true
}

interface IndexedCompany {
  company: Company
  cinUpper: string
  normalizedName: string
  normalizedOldName: string
}

export function createCompanySearchEngine(
  companies: Company[],
  customOptions?: Partial<IFuseOptions<Company>>,
): CompanySearchEngine {
  // Precompute normalized fields once when the dataset changes (never per keystroke).
  const indexed: IndexedCompany[] = companies.map((company) => ({
    company,
    cinUpper: company.companyNumber.toUpperCase(),
    normalizedName: normalizeSearchText(company.name),
    normalizedOldName: company.oldName ? normalizeSearchText(company.oldName) : '',
  }))

  const fuse = new Fuse(companies, {
    ...DEFAULT_COMPANY_FUSE_OPTIONS,
    ...customOptions,
  })

  return {
    getCount: () => companies.length,
    search: (query, options) => {
      const trimmed = query.trim()

      let ranked: CompanySearchResult[]
      if (!trimmed) {
        ranked = companies.map((company) => ({
          company,
          score: 0,
          matches: [],
        }))
      } else {
        if (isQueryTooShort(trimmed)) {
          return []
        }

        const cinQuery = trimmed.toUpperCase().replace(/\s+/g, '')
        const normalizedQuery = normalizeSearchText(trimmed)
        // Registered names contain no digits, so only digit-bearing input is
        // treated as a CIN fragment. This stops "tc" matching every "PTC" CIN.
        const looksLikeCin = /\d/.test(cinQuery)

        // Keyed strictly by unique CIN so duplicate company names are never merged.
        const bestByCin = new Map<string, CompanySearchResult>()

        const recordHit = (entry: CompanySearchResult) => {
          const existing = bestByCin.get(entry.company.companyNumber)
          if (!existing) {
            bestByCin.set(entry.company.companyNumber, entry)
            return
          }
          const newTier = entry.matchTier ?? 6
          const oldTier = existing.matchTier ?? 6
          if (
            newTier < oldTier ||
            (newTier === oldTier && entry.score < existing.score)
          ) {
            bestByCin.set(entry.company.companyNumber, entry)
          }
        }


        // Deterministic priority tiers 1–5
        for (const item of indexed) {
          const { company, cinUpper, normalizedName, normalizedOldName } = item

          // Tier 1: Exact CIN match
          if (cinUpper === cinQuery) {
            recordHit({
              company,
              score: 0,
              matches: [],
              matchTier: 1,
              matchReason: 'Exact CIN match',
            })
            continue
          }

          // Tier 2: Exact registered company name
          if (normalizedName === normalizedQuery) {
            recordHit({
              company,
              score: 0,
              matches: [],
              matchTier: 2,
              matchReason: 'Exact company name match',
            })
            continue
          }

          // Tier 3: Exact previous company name
          if (normalizedOldName && normalizedOldName === normalizedQuery) {
            recordHit({
              company,
              score: 0,
              matches: [],
              matchTier: 3,
              matchReason: 'Exact previous name match',
            })
            continue
          }

          // Tier 4: Partial CIN match.
          if (looksLikeCin && cinUpper.includes(cinQuery)) {
            recordHit({
              company,
              score: cinUpper.startsWith(cinQuery) ? 0.015 : 0.025,
              matches: [],
              matchTier: 4,
              matchReason: 'Matched CIN',
            })
            continue
          }

          // Tier 4: Partial registered name.
          const nameScore = partialNameScore(normalizedName, normalizedQuery)
          if (nameScore !== null) {
            recordHit({
              company,
              score: nameScore,
              matches: [],
              matchTier: 4,
              matchReason: 'Matched company name',
            })
            continue
          }

          // Tier 5: Partial previous name.
          const oldScore = partialNameScore(normalizedOldName, normalizedQuery)
          if (oldScore !== null) {
            recordHit({
              company,
              score: oldScore,
              matches: [],
              matchTier: 5,
              matchReason: 'Matched previous name',
            })
          }
        }

        // Tier 6: Fuzzy matching is a fallback for typos. It runs only when
        // nothing matched exactly or partially, so it never pads real matches.
        if (
          bestByCin.size === 0 &&
          searchableLength(trimmed) >= MIN_FUZZY_LENGTH
        ) {
          // A close spelling wins outright. Broad fuzzy search would also
          // return every company sharing words like "Private Limited".
          const closeHits = findCloseNameMatches(indexed, normalizedQuery)
          closeHits.forEach(recordHit)

          for (const hit of closeHits.length > 0 ? [] : fuse.search(trimmed)) {
            const matches = hit.matches ?? []
            recordHit({
              company: hit.item,
              score: hit.score ?? 1,
              matches,
              matchTier: 6,
              matchReason: deriveFuzzyMatchReason(matches),
            })
          }
        }

        // If any name matches exactly, show only exact records: registered-name
        // matches (tier 2) sort ahead of previous-name matches (tier 3).
        // This is decided before filtering, so a filter only narrows results.
        const allHits = Array.from(bestByCin.values())
        const exactHits = allHits.filter((entry) => (entry.matchTier ?? 6) <= 3)
        const prioritizedHits = exactHits.length > 0 ? exactHits : allHits

        // Sort strictly by tier (1 → 6), then score (lower is better), then name, then CIN.
        ranked = prioritizedHits.sort((a, b) => {
          const tierDiff = (a.matchTier ?? 6) - (b.matchTier ?? 6)
          if (tierDiff !== 0) return tierDiff
          const scoreDiff = a.score - b.score
          if (scoreDiff !== 0) return scoreDiff
          const nameDiff = a.company.name.localeCompare(b.company.name)
          if (nameDiff !== 0) return nameDiff
          return a.company.companyNumber.localeCompare(b.company.companyNumber)
        })
      }

      const filtered = ranked.filter((entry) =>
        matchesFilters(entry.company, options),
      )

      if (typeof options?.limit === 'number' && options.limit >= 0) {
        return filtered.slice(0, options.limit)
      }

      return filtered
    },
  }
}

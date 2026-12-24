import { beforeAll, describe, expect, it } from 'vitest'
import csv from '../../public/data/companies.csv?raw'
import { parseCompaniesCsv } from './companyData'
import {
  createCompanySearchEngine,
  isQueryTooShort,
  normalizeSearchText,
  type CompanySearchEngine,
  type CompanySearchOptions,
} from './search'
import type { Company } from '@/types/company'

let companies: Company[]
let engine: CompanySearchEngine

beforeAll(async () => {
  const loaded = await parseCompaniesCsv(csv)
  expect(loaded.issues).toEqual([])
  companies = loaded.companies
  engine = createCompanySearchEngine(companies)
})

const cins = (query: string, options?: CompanySearchOptions) =>
  engine.search(query, options).map((r) => r.company.companyNumber)

/** What a brand-new engine returns, i.e. with no search history at all. */
const freshCins = (query: string, options?: CompanySearchOptions) =>
  createCompanySearchEngine(companies)
    .search(query, options)
    .map((r) => r.company.companyNumber)

const prefixes = (value: string) =>
  Array.from({ length: value.length + 1 }, (_, i) => value.slice(0, i))

const FULL = 'Chandika Textiles Private Limited'

describe('typing and deleting', () => {
  it('gives the same results for a query whether typed or deleted back to', () => {
    const typed = new Map(prefixes(FULL).map((q) => [q, cins(q)]))
    for (const query of prefixes(FULL).reverse()) {
      expect(cins(query), query).toEqual(typed.get(query))
      expect(cins(query), query).toEqual(freshCins(query))
    }
  })

  it('never grows the list while typing a name that exists', () => {
    // From 3 characters on, when mid-word matching is already active.
    let previous = companies.length
    for (const query of prefixes(FULL).slice(3)) {
      const count = cins(query).length
      expect(count, query).toBeGreaterThan(0)
      expect(count, query).toBeLessThanOrEqual(previous)
      previous = count
    }
  })

  it('switches between long, short and empty queries without carry-over', () => {
    for (const query of [FULL, 'C', 'Ch', '', 'Quilon Agro Inda', 'u', FULL]) {
      expect(cins(query), query).toEqual(freshCins(query))
    }
  })
})

describe('empty and short input', () => {
  it('returns all 600 companies for empty or blank input', () => {
    expect(cins('')).toHaveLength(600)
    expect(cins('   ')).toHaveLength(600)
  })

  it('returns nothing for one character or punctuation only', () => {
    for (const query of ['a', 'u', '9', ' c ', 'c.', '!!']) {
      expect(isQueryTooShort(query), query).toBe(true)
      expect(cins(query), query).toEqual([])
    }
    expect(isQueryTooShort('')).toBe(false)
    expect(isQueryTooShort('ch')).toBe(false)
  })

  it('matches only word starts for two characters', () => {
    for (const { company } of engine.search('ch')) {
      const names = ` ${normalizeSearchText(company.name)} ${normalizeSearchText(company.oldName ?? '')}`
      expect(names).toContain(' ch')
    }
  })
})

describe('ranking', () => {
  it('returns only exact records for an exact registered name', () => {
    const results = engine.search('Parvatiya Trading Private Limited')
    expect(results).toHaveLength(4)
    expect(results.every((r) => r.matchTier === 2)).toBe(true)
  })

  it('keeps every record that shares a name, by CIN', () => {
    const found = cins('Manthan Logistics Private Limited')
    expect(found).toHaveLength(5)
    expect(new Set(found).size).toBe(5)
  })

  it('lists exact registered names before exact previous names', () => {
    const name = 'Harbourly Electricals Private Limited'
    const tiers = engine.search(name).map((r) => r.matchTier)
    const registered = companies.filter((c) => c.name === name).length
    const previous = companies.filter((c) => c.oldName === name && c.name !== name).length
    expect(registered).toBeGreaterThan(0)
    expect(previous).toBeGreaterThan(0)
    expect(tiers).toEqual([
      ...Array<number>(registered).fill(2),
      ...Array<number>(previous).fill(3),
    ])
  })

  it('finds a previous name and an exact CIN', () => {
    expect(cins('Everline Foods Pvt Ltd')[0]).toBe('U91543WB1991PTC100411')
    expect(cins('U91543WB1991PTC100411')).toEqual(['U91543WB1991PTC100411'])
  })

  it('matches partial CINs only for input containing a digit', () => {
    expect(cins('U91543')).toContain('U91543WB1991PTC100411')
    expect(engine.search('tc').every((r) => r.matchReason !== 'Matched CIN')).toBe(true)
  })

  it('uses fuzzy matching only when nothing else matches', () => {
    const typo = engine.search('Quilon Agro Inda')
    // Two records share this name, so both tie for first place.
    expect(typo.slice(0, 2).map((r) => r.company.companyNumber)).toContain('U91543WB1991PTC100411')
    expect(typo.every((r) => r.matchTier === 6)).toBe(true)
    expect(engine.search('Chan').every((r) => r.matchTier !== 6)).toBe(true)
  })
})

describe('misspelled full names', () => {
  it.each([
    'Parvatiya Tradding Private Limited',
    'Pravatiya Trading Private Limited',
    'Parvatiya Trading Private Limted',
  ])('shows only Parvatiya Trading for "%s"', (query) => {
    expect(cins(query)).toEqual(cins('Parvatiya Trading Private Limited'))
  })

  it('handles a partly typed name with a typo', () => {
    for (const query of ['parvatiya tradding', 'parvatiya tradd']) {
      const results = engine.search(query)
      expect(results.length, query).toBeGreaterThan(0)
      expect(
        results.every((r) => r.company.name.startsWith('Parvatiya Trading')),
        query,
      ).toBe(true)
      expect(cins(query)).toEqual(expect.arrayContaining(cins('Parvatiya Trading Private Limited')))
    }
  })

  it('does not replace a filtered-out close match with other companies', () => {
    const results = engine.search('Parvatiya Tradding Private Limited', { state: 'Gujarat' })
    expect(results.every((r) => r.company.name === 'Parvatiya Trading Private Limited')).toBe(true)
  })
})

describe('filters', () => {
  const options: CompanySearchOptions = { state: 'Gujarat', status: 'Active' }

  it('applies state and status to an empty query', () => {
    expect(cins('', { state: 'Gujarat' })).toHaveLength(67)
    expect(cins('', { status: 'Active' })).toHaveLength(339)
    expect(cins('', options)).toHaveLength(32)
  })

  it('stays applied while typing and deleting', () => {
    const queries = prefixes(FULL)
    for (const query of [...queries, ...queries.reverse()]) {
      const expected = cins(query).filter((cin) => {
        const company = companies.find((c) => c.companyNumber === cin)!
        return company.state === options.state && company.status === options.status
      })
      expect(cins(query, options), query).toEqual(expected)
    }
  })
})

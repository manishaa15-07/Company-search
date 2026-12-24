// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import csv from '../public/data/companies.csv?raw'
import App from './App'

vi.mock('@/lib/companyData', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/companyData')>()
  return { ...actual, loadCompanies: () => actual.parseCompaniesCsv(csv) }
})

const input = () =>
  screen.getByRole<HTMLInputElement>('searchbox', { name: /search companies/i })
const type = (value: string) => fireEvent.change(input(), { target: { value } })
const cards = () =>
  document.querySelectorAll('#results h3.text-base.leading-snug').length
const prompt = () => screen.queryByText('Keep typing to search')

beforeEach(async () => {
  render(<App />)
  await screen.findByText('600 records')
})
afterEach(cleanup)

describe('search box', () => {
  it('updates on each typed and deleted character', () => {
    expect(cards()).toBe(600)

    type('C')
    expect(prompt()).not.toBeNull()
    expect(cards()).toBe(0)

    type('Ch')
    const two = cards()
    type('Cha')
    const three = cards()
    expect(prompt()).toBeNull()
    expect(two).toBeGreaterThan(three)

    type('Ch')
    expect(cards()).toBe(two)
    type('C')
    expect(prompt()).not.toBeNull()
    type('')
    expect(prompt()).toBeNull()
    expect(cards()).toBe(600)
  }, 30_000)

  it('restores all companies with the clear button', () => {
    type('Manthan Logistics Private Limited')
    expect(cards()).toBe(5)
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(input().value).toBe('')
    expect(cards()).toBe(600)
  }, 30_000)

  it('keeps filters while the query changes and is cleared', () => {
    fireEvent.change(screen.getByLabelText('Filter by state'), { target: { value: 'Gujarat' } })
    fireEvent.change(screen.getByLabelText('Filter by company status'), { target: { value: 'Active' } })
    expect(cards()).toBe(32)

    type('a')
    expect(prompt()).not.toBeNull()
    type('zzzz')
    expect(screen.queryByText('No matching companies found')).not.toBeNull()
    type('')
    expect(cards()).toBe(32)
  }, 30_000)
})

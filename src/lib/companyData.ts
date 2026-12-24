import {
  COMPANY_STATUSES,
  type Company,
  type CompanyLoadResult,
  type CompanyStatus,
  type CompanyType,
  type CompanyValidationIssue,
  type RawCompanyRecord,
} from '@/types/company'
import { loadCsvDataset, parseCsvText } from './csvParser'

const CIN_PATTERN = /^[UL]\d{5}[A-Z]{2}\d{4}(PTC|PLC)\d{6}$/
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const STATUS_LOOKUP = new Map<string, CompanyStatus>(
  COMPANY_STATUSES.map((status) => [status.toLowerCase(), status]),
)

function cleanText(value: string | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim()
}

function isValidIsoDate(dateStr: string): boolean {
  if (!ISO_DATE_PATTERN.test(dateStr)) {
    return false
  }
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function normalizeStatus(rawStatus: string): CompanyStatus | null {
  return STATUS_LOOKUP.get(rawStatus.toLowerCase()) ?? null
}

function deriveCompanyType(cin: string): CompanyType {
  return cin.includes('PLC') ? 'Public' : 'Private'
}

export function normalizeCompanyRecord(
  raw: RawCompanyRecord,
  rowNumber: number,
): { company: Company | null; issues: CompanyValidationIssue[] } {
  const issues: CompanyValidationIssue[] = []

  const companyNumber = cleanText(raw.company_number).toUpperCase()
  const name = cleanText(raw.name)
  const oldNameRaw = cleanText(raw.old_name)
  const oldName = oldNameRaw.length > 0 ? oldNameRaw : null
  const state = cleanText(raw.state)
  const incorporated = cleanText(raw.incorporated)
  const statusRaw = cleanText(raw.status)
  const capitalRaw = cleanText(raw.paid_up_capital_inr).replace(/,/g, '')

  if (!CIN_PATTERN.test(companyNumber)) {
    issues.push({
      row: rowNumber,
      field: 'company_number',
      message: 'Invalid CIN format (expected 21-character Indian CIN).',
      value: companyNumber,
    })
  }

  if (!name) {
    issues.push({
      row: rowNumber,
      field: 'name',
      message: 'Company name is required.',
      value: name,
    })
  }

  if (!state) {
    issues.push({
      row: rowNumber,
      field: 'state',
      message: 'State is required.',
      value: state,
    })
  }

  if (!isValidIsoDate(incorporated)) {
    issues.push({
      row: rowNumber,
      field: 'incorporated',
      message: 'Incorporation date must be a valid YYYY-MM-DD date.',
      value: incorporated,
    })
  }

  const status = normalizeStatus(statusRaw)
  if (!status) {
    issues.push({
      row: rowNumber,
      field: 'status',
      message: `Unsupported status "${statusRaw}".`,
      value: statusRaw,
    })
  }

  const paidUpCapitalInr = Number(capitalRaw)
  if (
    capitalRaw === '' ||
    !Number.isFinite(paidUpCapitalInr) ||
    paidUpCapitalInr < 0
  ) {
    issues.push({
      row: rowNumber,
      field: 'paid_up_capital_inr',
      message: 'Paid-up capital must be a non-negative number.',
      value: capitalRaw,
    })
  }

  if (issues.length > 0 || !status) {
    return { company: null, issues }
  }

  const incorporatedYear = Number(incorporated.slice(0, 4))

  return {
    company: {
      companyNumber,
      name,
      oldName,
      state,
      incorporated,
      incorporatedYear,
      status,
      companyType: deriveCompanyType(companyNumber),
      paidUpCapitalInr,
    },
    issues: [],
  }
}

export function normalizeAndValidateCompanies(
  rawRows: RawCompanyRecord[],
): CompanyLoadResult {
  const companies: Company[] = []
  const issues: CompanyValidationIssue[] = []
  const seenCins = new Set<string>()

  rawRows.forEach((row, index) => {
    // CSV data rows start at line 2 (line 1 is header).
    const rowNumber = index + 2
    const { company, issues: rowIssues } = normalizeCompanyRecord(row, rowNumber)

    if (!company) {
      issues.push(...rowIssues)
      return
    }

    if (seenCins.has(company.companyNumber)) {
      issues.push({
        row: rowNumber,
        field: 'company_number',
        message: 'Duplicate company number detected.',
        value: company.companyNumber,
      })
      return
    }

    seenCins.add(company.companyNumber)
    companies.push(company)
  })

  return {
    companies,
    totalRows: rawRows.length,
    validCount: companies.length,
    skippedCount: rawRows.length - companies.length,
    issues,
  }
}

export async function parseCompaniesCsv(
  csvText: string,
): Promise<CompanyLoadResult> {
  const rawRows = await parseCsvText<RawCompanyRecord>(csvText)
  return normalizeAndValidateCompanies(rawRows)
}

export async function loadCompanies(
  url = '/data/companies.csv',
): Promise<CompanyLoadResult> {
  const rawRows = await loadCsvDataset<RawCompanyRecord>(url)
  return normalizeAndValidateCompanies(rawRows)
}

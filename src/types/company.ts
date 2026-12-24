export const COMPANY_STATUSES = [
  'Active',
  'Strike Off',
  'Amalgamated',
  'Under Liquidation',
] as const

export type CompanyStatus = (typeof COMPANY_STATUSES)[number]

export type CompanyType = 'Private' | 'Public'

/** Raw row shape exactly as it appears in public/data/companies.csv */
export interface RawCompanyRecord {
  company_number?: string
  name?: string
  old_name?: string
  state?: string
  incorporated?: string
  status?: string
  paid_up_capital_inr?: string
}

/** Normalized, validated company record used across the app */
export interface Company {
  companyNumber: string
  name: string
  oldName: string | null
  state: string
  incorporated: string
  incorporatedYear: number
  status: CompanyStatus
  companyType: CompanyType
  paidUpCapitalInr: number
}

export interface CompanyValidationIssue {
  row: number
  field: string
  message: string
  value?: string
}

export interface CompanyLoadResult {
  companies: Company[]
  totalRows: number
  validCount: number
  skippedCount: number
  issues: CompanyValidationIssue[]
}

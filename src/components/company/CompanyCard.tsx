import {
  Building2,
  Calendar,
  Hash,
  History,
  IndianRupee,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import type { Company, CompanyStatus } from '@/types/company'

const STATUS_BADGE_VARIANT: Record<
  CompanyStatus,
  'success' | 'danger' | 'info' | 'warning'
> = {
  Active: 'success',
  'Strike Off': 'danger',
  Amalgamated: 'info',
  'Under Liquidation': 'warning',
}

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export interface CompanyCardProps {
  company: Company
  matchReason?: string
}

export function CompanyCard({ company, matchReason }: CompanyCardProps) {
  return (
    <Card className="group rounded-xl border-slate-200 p-5 shadow-none transition-colors duration-150 hover:border-[#c99bd2] hover:bg-[#fdfafd] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Building2
              className="h-4 w-4 shrink-0 text-[#9655a3]"
              aria-hidden="true"
            />
            <h3 className="text-base font-semibold leading-snug tracking-[-0.01em] text-[#211a24] sm:text-[1.05rem]">
              {company.name}
            </h3>
          </div>

          {company.oldName && (
            <p className="flex items-center gap-1.5 pl-6 text-xs text-slate-600">
              <History className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>
                Previous name:{' '}
                <span className="font-medium text-slate-800">
                  {company.oldName}
                </span>
              </span>
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-6 sm:justify-end sm:pl-0">
          {matchReason && (
            <span className="inline-flex items-center gap-1 rounded-md border border-[#eadced] bg-[#fcf7fd] px-2.5 py-1 text-xs font-semibold text-[#794484]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              {matchReason}
            </span>
          )}
          <Badge variant={STATUS_BADGE_VARIANT[company.status]}>
            {company.status}
          </Badge>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-slate-200 pt-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-1 text-slate-500">
            <Hash className="h-3 w-3" aria-hidden="true" />
            CIN
          </dt>
          <dd className="break-all font-mono text-xs font-semibold text-[#302735]">
            {company.companyNumber}
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-1 text-slate-500">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            State
          </dt>
          <dd className="font-semibold text-slate-800">{company.state}</dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-1 text-slate-500">
            <Calendar className="h-3 w-3" aria-hidden="true" />
            Incorporated
          </dt>
          <dd className="font-medium tabular-nums text-slate-900">
            {company.incorporated}
          </dd>
        </div>

        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-1 text-slate-500">
            <IndianRupee className="h-3 w-3" aria-hidden="true" />
            Paid-Up Capital
          </dt>
          <dd className="font-medium tabular-nums text-slate-900">
            {INR_FORMATTER.format(company.paidUpCapitalInr)}
          </dd>
        </div>
      </dl>
    </Card>
  )
}

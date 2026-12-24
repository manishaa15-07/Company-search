import { Card } from '@/components/ui'

export interface CompanyCardSkeletonProps {
  count?: number
}

export function CompanyCardSkeleton({ count = 3 }: CompanyCardSkeletonProps) {
  return (
    <div className="grid gap-3" aria-busy="true" aria-label="Loading companies">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="p-5">
          <div className="animate-pulse space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="h-4 w-64 rounded bg-slate-200" />
                <div className="h-3 w-44 rounded bg-slate-100" />
              </div>
              <div className="h-5 w-20 rounded-full bg-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 lg:grid-cols-4">
              <div className="space-y-1.5">
                <div className="h-2.5 w-10 rounded bg-slate-100" />
                <div className="h-3.5 w-36 rounded bg-slate-200" />
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-12 rounded bg-slate-100" />
                <div className="h-3.5 w-24 rounded bg-slate-200" />
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-16 rounded bg-slate-100" />
                <div className="h-3.5 w-20 rounded bg-slate-200" />
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-20 rounded bg-slate-100" />
                <div className="h-3.5 w-28 rounded bg-slate-200" />
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  )
}

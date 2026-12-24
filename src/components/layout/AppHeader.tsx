import type { ReactNode } from 'react'

export interface AppHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
}

export function AppHeader({ title, subtitle, actions }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <a href="#main" className="flex shrink-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a65fb5]">
          <img src="/filesure-logo.webp" alt="FileSure" className="h-7 w-auto max-w-[185px] object-contain sm:h-8 sm:max-w-[215px]" />
          <span className="hidden border-l border-slate-200 pl-3 text-sm font-medium text-slate-500 sm:inline">{subtitle ?? title}</span>
        </a>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#main" className="transition-colors hover:text-[#8d4b9b]">Company search</a>
          <a href="#results" className="transition-colors hover:text-[#8d4b9b]">Explore records</a>
        </nav>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}

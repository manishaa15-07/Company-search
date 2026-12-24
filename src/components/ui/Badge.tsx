import type { HTMLAttributes } from 'react'

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200 ring-inset',
  success: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20 ring-inset',
  warning: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/25 ring-inset',
  danger: 'bg-rose-50 text-rose-800 ring-1 ring-rose-600/20 ring-inset',
  info: 'bg-blue-50 text-blue-800 ring-1 ring-blue-600/20 ring-inset',
}

export function Badge({
  variant = 'neutral',
  className = '',
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]} ${className}`}
      {...props}
    />
  )
}

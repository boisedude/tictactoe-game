/**
 * O Mark Component
 * One chalk loop, drawn in about 220 ms when the mark is played. The loop
 * starts near the top, runs anticlockwise and overlaps a little where it
 * closes, the way a hand draws it. Three variants, chosen by square.
 */

import { memo } from 'react'
import { cn } from '@/lib/utils'

interface OMarkProps {
  /** Which of the hand-drawn variants to use (0, 1 or 2) */
  variant?: number
  /** Draw the loop in when the mark mounts */
  animate?: boolean
  className?: string
}

const VARIANTS = [
  'M 60 22 C 42 15 22 26 21 48 C 20 69 35 81 52 80 C 70 79 81 65 79 46 C 77 29 64 20 47 22',
  'M 57 21 C 38 17 21 30 22 51 C 23 70 38 80 55 78 C 72 76 80 61 78 44 C 76 28 63 19 45 23',
  'M 62 24 C 45 14 23 24 22 46 C 21 67 33 80 50 81 C 68 82 80 67 80 49 C 80 31 68 21 49 21',
]

export const OMark = memo(function OMark({ variant = 0, animate = false, className }: OMarkProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('ttt-mark ttt-mark-o', className)}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g filter="url(#ttt-chalk)">
        <path d={VARIANTS[variant % VARIANTS.length]} pathLength={1} className={cn(animate && 'ttt-draw ttt-draw-o')} />
      </g>
    </svg>
  )
})

/**
 * X Mark Component
 * Two chalk strokes, each drawn in about 130 ms when the mark is played.
 * Three hand-drawn variants, so a board of X's looks written, not stamped.
 */

import { memo } from 'react'
import { cn } from '@/lib/utils'

interface XMarkProps {
  /** Which of the hand-drawn variants to use (0, 1 or 2) */
  variant?: number
  /** Draw the strokes in when the mark mounts */
  animate?: boolean
  /** Faint outline of the player's mark on an empty square */
  ghost?: boolean
  className?: string
}

// Top-left to bottom-right first, then top-right to bottom-left, as people write it
const VARIANTS: [string, string][] = [
  ['M 25 23 Q 47 46 77 79', 'M 76 23 Q 53 50 24 79'],
  ['M 22 28 Q 53 49 74 77', 'M 79 21 Q 49 46 27 76'],
  ['M 28 21 Q 49 53 79 74', 'M 73 27 Q 46 52 21 75'],
]

export const XMark = memo(function XMark({ variant = 0, animate = false, ghost = false, className }: XMarkProps) {
  const [first, second] = VARIANTS[variant % VARIANTS.length]
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('ttt-mark ttt-mark-x', ghost && 'ttt-ghost', className)}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g filter="url(#ttt-chalk)">
        <path d={first} pathLength={1} className={cn(animate && 'ttt-draw ttt-draw-x1')} />
        <path d={second} pathLength={1} className={cn(animate && 'ttt-draw ttt-draw-x2')} />
      </g>
    </svg>
  )
})

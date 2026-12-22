/**
 * Tic-Tac-Toe Cell Component
 * One square of the slate: a full-square tap target holding a chalk mark,
 * a faint ghost of your X on hover, the brass hint ring, and a brass dust
 * wash on the last move.
 */

import { memo } from 'react'
import type { CellValue } from '@/types/tictactoe.types'
import { XMark } from './XMark'
import { OMark } from './OMark'
import { cn } from '@/lib/utils'

interface CellProps {
  row: number
  col: number
  value: CellValue
  onClick: (row: number, col: number) => void
  isLastPlaced: boolean
  isWinning: boolean
  /** Suggested by a hint: a static brass ring */
  isHint?: boolean
  disabled?: boolean
}

export const Cell = memo(function Cell({
  row,
  col,
  value,
  onClick,
  isLastPlaced,
  isWinning,
  isHint = false,
  disabled = false,
}: CellProps) {
  const handleClick = () => {
    if (!disabled && value === null) {
      onClick(row, col)
    }
  }

  // Accessible label for the cell
  const colLetter = String.fromCharCode(65 + col) // A, B, C
  const rowNumber = row + 1 // 1, 2, 3
  const cellState = value === null ? 'empty' : value === 1 ? 'X' : 'O'
  const ariaLabel = `Cell ${colLetter}${rowNumber}, ${cellState}${isLastPlaced ? ', last move' : ''}${isWinning ? ', winning position' : ''}${isHint ? ', suggested by hint' : ''}`

  const canInteract = !disabled && value === null
  // A Latin square, so no two neighbouring squares share a hand-drawn variant
  const variant = (row + 2 * col) % 3

  return (
    <button
      type="button"
      className={cn('ttt-cell', canInteract && 'ttt-cell-open', isLastPlaced && 'ttt-cell-last')}
      data-hint={isHint || undefined}
      onClick={handleClick}
      // Not the disabled attribute: that would drop keyboard focus after every move
      aria-disabled={!canInteract}
      aria-label={ariaLabel}
      data-row={row}
      data-col={col}
    >
      {isHint && <span className="ttt-hint-ring arcade-hint" aria-hidden="true" />}
      {value === 1 && <XMark variant={variant} animate />}
      {value === 2 && <OMark variant={variant} animate />}
      {value === null && canInteract && <XMark variant={variant} ghost />}
    </button>
  )
})

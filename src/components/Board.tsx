/**
 * Tic-Tac-Toe Board Component
 * A small framed school slate on the table: walnut frame, charcoal slate,
 * a hand-drawn chalk grid, chalk marks, and one brass-yellow chalk stroke
 * through the winning three.
 */

import { memo } from 'react'
import type { Board as BoardType, Position } from '@/types/tictactoe.types'
import { Cell } from './Cell'

interface BoardProps {
  board: BoardType
  onCellClick: (row: number, col: number) => void
  isLastPlaced: (row: number, col: number) => boolean
  isWinningPosition: (row: number, col: number) => boolean
  disabled?: boolean
  winningLine?: Position[] | null
  /** Square suggested by a hint */
  hint?: Position | null
}

// The four grid lines in a 300-unit square, each a little uneven, as drawn by hand
const GRID_LINES = [
  'M 101 13 C 99 70 103 120 100 170 C 98 215 102 250 100 288',
  'M 199 15 C 201 65 198 125 200 175 C 202 225 199 255 201 286',
  'M 13 100 C 70 102 125 98 175 101 C 225 103 255 99 287 101',
  'M 15 201 C 70 199 120 202 170 200 C 220 198 260 202 286 199',
]

// One stroke through the winning three: centre to centre, run a little past
// both ends, with a slight bow so it reads as drawn rather than ruled.
function strikePath(winningLine: Position[] | null | undefined): string | null {
  if (!winningLine || winningLine.length !== 3) return null
  const [start, , end] = winningLine
  const x1 = start.col * 100 + 50
  const y1 = start.row * 100 + 50
  const x2 = end.col * 100 + 50
  const y2 = end.row * 100 + 50
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  const ext = 32
  const sx = x1 - ux * ext
  const sy = y1 - uy * ext
  const ex = x2 + ux * ext
  const ey = y2 + uy * ext
  // Bow sideways by about 2% of the length
  const bow = len * 0.02
  const cx = (sx + ex) / 2 - uy * bow
  const cy = (sy + ey) / 2 + ux * bow
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`
}

export const Board = memo(function Board({
  board,
  onCellClick,
  isLastPlaced,
  isWinningPosition,
  disabled = false,
  winningLine,
  hint = null,
}: BoardProps) {
  const strike = strikePath(winningLine)

  return (
    <div className="arcade-board ttt-frame">
      <div className="ttt-slate">
        {/* Chalk: roughened edges and a dusty, broken fill, shared by every stroke on the slate */}
        <svg className="ttt-defs" aria-hidden="true" focusable="false">
          <defs>
            <filter id="ttt-chalk" filterUnits="userSpaceOnUse" x="-20" y="-20" width="340" height="340" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="4" result="warp" />
              <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="rough" />
              <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" result="grain" />
              <feColorMatrix
                in="grain"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 0 0 0 2.45"
                result="dust"
              />
              <feComposite in="rough" in2="dust" operator="in" />
            </filter>
          </defs>
        </svg>

        <svg className="ttt-grid" viewBox="0 0 300 300" fill="none" aria-hidden="true">
          <g filter="url(#ttt-chalk)" stroke="currentColor" strokeLinecap="round">
            {GRID_LINES.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </svg>

        <div className="ttt-cells" role="group" aria-label="Tic-tac-toe board, 3 by 3 grid">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                row={rowIndex}
                col={colIndex}
                value={cell}
                onClick={onCellClick}
                isLastPlaced={isLastPlaced(rowIndex, colIndex)}
                isWinning={isWinningPosition(rowIndex, colIndex)}
                isHint={hint !== null && hint.row === rowIndex && hint.col === colIndex}
                disabled={disabled}
              />
            ))
          )}
        </div>

        {strike && (
          <svg className="ttt-strike" viewBox="0 0 300 300" fill="none" aria-hidden="true">
            <g filter="url(#ttt-chalk)" stroke="currentColor" strokeLinecap="round">
              <path key={strike} d={strike} pathLength={1} className="ttt-draw ttt-draw-strike" />
            </g>
          </svg>
        )}
      </div>
    </div>
  )
})

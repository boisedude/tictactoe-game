import { render, screen, fireEvent, act } from '@testing-library/react'
import { TicTacToeGame } from '@/pages/TicTacToeGame'
import { getAIMove } from '@/lib/aiStrategies'
import type { Board } from '@/types/tictactoe.types'

describe('Hint', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    window.history.pushState({}, '', '/?character=bentley')
  })
  afterEach(() => {
    jest.useRealTimers()
    window.history.pushState({}, '', '/')
  })

  it('suggests the winning square for the player', () => {
    const board: Board = [
      [1, 1, null],
      [2, 2, null],
      [null, null, null],
    ]
    expect(getAIMove(board, 1, 'hard')).toEqual({ row: 0, col: 2 })
  })

  it('marks a square, announces it, and clears when the player moves', () => {
    render(<TicTacToeGame />)
    const hint = screen.getByRole('button', { name: 'Hint: show a suggested square' })
    expect(hint).toBeEnabled()

    fireEvent.click(hint)
    const marked = document.querySelectorAll('[data-hint]')
    expect(marked).toHaveLength(1)
    expect(screen.getByText(/^Hint: [ABC][123]$/)).toBeInTheDocument()
    expect(hint).toBeDisabled()

    fireEvent.click(marked[0])
    act(() => {
      jest.advanceTimersByTime(300)
    })
    expect(document.querySelectorAll('[data-hint]')).toHaveLength(0)
    // Disabled while Bentley moves, available again on the player's turn
    expect(hint).toBeDisabled()
    act(() => {
      jest.advanceTimersByTime(2000)
    })
    expect(hint).toBeEnabled()
  })
})

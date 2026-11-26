/**
 * Tic-Tac-Toe Game Hook
 * Main game state management for Tic-Tac-Toe
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import type { GameState, Difficulty, Position, Move, UndoSnapshot } from '@/types/tictactoe.types'
import { createInitialGameState, placeMark, checkGameOver, isEmpty } from '@/lib/tictactoeRules'
import { getAIMove } from '@/lib/aiStrategies'
import { AI_REPLY_MIN_MS } from '@/constants/gameConstants'

export function useTicTacToeGame(initialDifficulty: Difficulty = 'medium') {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialGameState('pvc', initialDifficulty)
  )

  const aiMoveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  // True from the player's move until the opponent's reply lands
  const aiMoveScheduledRef = useRef(false)
  // When the player last moved, so the reply can land no sooner than AI_REPLY_MIN_MS after it
  const playerMovedAtRef = useRef(0)

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (aiMoveTimeoutRef.current) {
        clearTimeout(aiMoveTimeoutRef.current)
      }
    }
  }, [])

  // The opponent (player 2 = O) replies. The search runs in the next task, so
  // the player's mark is on the board and drawing first; the reply then lands
  // AI_REPLY_MIN_MS after the player's move, or as soon as the search is done
  // if it took longer.
  useEffect(() => {
    if (gameState.currentPlayer !== 2 || gameState.status !== 'playing' || gameState.mode !== 'pvc') {
      return
    }
    aiMoveScheduledRef.current = true
    const board = gameState.board
    const difficulty = gameState.difficulty

    aiMoveTimeoutRef.current = setTimeout(() => {
      let aiPosition: Position | null = null
      try {
        aiPosition = getAIMove(board, 2, difficulty)
      } catch {
        aiPosition = null
      }
      if (!aiPosition) {
        aiMoveScheduledRef.current = false
        return
      }
      const position = aiPosition
      const wait = Math.max(0, AI_REPLY_MIN_MS - (Date.now() - playerMovedAtRef.current))
      aiMoveTimeoutRef.current = setTimeout(() => {
        aiMoveTimeoutRef.current = null
        aiMoveScheduledRef.current = false
        setGameState((prevState) => {
          if (prevState.board !== board) return prevState
          try {
            const newBoard = placeMark(prevState.board, position, 2)
            const move: Move = { position, player: 2 }
            const gameOver = checkGameOver(newBoard)
            return {
              ...prevState,
              board: newBoard,
              currentPlayer: 1,
              status: gameOver.isOver ? (gameOver.isDraw ? 'draw' : 'won') : 'playing',
              winner: gameOver.winner,
              winningLine: gameOver.winningLine,
              moveHistory: [...prevState.moveHistory, move],
              lastMove: move,
            }
          } catch {
            return prevState
          }
        })
      }, wait)
    }, 0)

    return () => {
      if (aiMoveTimeoutRef.current) {
        clearTimeout(aiMoveTimeoutRef.current)
        aiMoveTimeoutRef.current = null
      }
      aiMoveScheduledRef.current = false
    }
  }, [gameState.currentPlayer, gameState.status, gameState.mode, gameState.board, gameState.difficulty])

  /**
   * Places the player's mark at once; the mark draws itself on the new position.
   */
  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (gameState.status !== 'playing' || gameState.currentPlayer !== 1) {
        return
      }
      const position = { row, col }
      if (!isEmpty(gameState.board, position)) {
        return
      }
      playerMovedAtRef.current = Date.now()

      setGameState((prevState) => {
        if (prevState.board !== gameState.board) return prevState
        try {
          // Save undo snapshot before player move (deep copy board)
          const undoSnapshot: UndoSnapshot = {
            board: prevState.board.map((r) => [...r]),
            currentPlayer: prevState.currentPlayer,
            moveHistory: [...prevState.moveHistory],
            lastMove: prevState.lastMove,
          }
          const newBoard = placeMark(prevState.board, position, 1)
          const move: Move = { position, player: 1 }
          const gameOver = checkGameOver(newBoard)
          return {
            ...prevState,
            board: newBoard,
            currentPlayer: 2,
            status: gameOver.isOver ? (gameOver.isDraw ? 'draw' : 'won') : 'playing',
            winner: gameOver.winner,
            winningLine: gameOver.winningLine,
            moveHistory: [...prevState.moveHistory, move],
            lastMove: move,
            undoHistory: [...prevState.undoHistory, undoSnapshot],
          }
        } catch {
          return prevState
        }
      })
    },
    [gameState.board, gameState.status, gameState.currentPlayer]
  )

  /**
   * Starts a new game, optionally against a different opponent
   */
  const startNewGame = useCallback((difficulty?: Difficulty) => {
    // Clear any pending timeouts
    if (aiMoveTimeoutRef.current) {
      clearTimeout(aiMoveTimeoutRef.current)
      aiMoveTimeoutRef.current = null
    }
    aiMoveScheduledRef.current = false

    setGameState(createInitialGameState('pvc', difficulty ?? gameState.difficulty))
  }, [gameState.difficulty])

  /**
   * Changes difficulty level
   */
  const changeDifficulty = useCallback((newDifficulty: Difficulty) => {
    setGameState((prevState) => ({
      ...prevState,
      difficulty: newDifficulty,
    }))
  }, [])

  /**
   * Undo the last move(s)
   * In VS AI mode: Undo both player's move AND AI's response
   * In PvP mode: Undo single move
   */
  const undoMove = useCallback(() => {
    // Don't allow undo while the opponent is replying
    if (aiMoveScheduledRef.current) {
      return
    }

    // Cancel any pending AI move
    if (aiMoveTimeoutRef.current) {
      clearTimeout(aiMoveTimeoutRef.current)
      aiMoveTimeoutRef.current = null
    }
    aiMoveScheduledRef.current = false

    setGameState((prevState) => {
      // Can't undo if no history or game not playing
      if (prevState.undoHistory.length === 0 || prevState.status !== 'playing') {
        return prevState
      }

      // Get the last undo snapshot
      const newUndoHistory = [...prevState.undoHistory]
      const snapshot = newUndoHistory.pop()!

      // Restore the state from snapshot
      return {
        ...prevState,
        board: snapshot.board,
        currentPlayer: snapshot.currentPlayer,
        moveHistory: snapshot.moveHistory,
        lastMove: snapshot.lastMove,
        undoHistory: newUndoHistory,
        // Clear any game-over state (shouldn't happen, but just in case)
        status: 'playing',
        winner: null,
        winningLine: undefined,
      }
    })
  }, [])

  /**
   * Checks if a position holds the last mark played
   */
  const lastPosition = gameState.lastMove?.position
  const isLastPlaced = useCallback(
    (row: number, col: number): boolean => lastPosition?.row === row && lastPosition?.col === col,
    [lastPosition]
  )

  /**
   * Checks if a position is part of the winning line
   */
  const isWinningPosition = useCallback(
    (row: number, col: number): boolean => {
      return gameState.winningLine?.some((pos) => pos.row === row && pos.col === col) || false
    },
    [gameState.winningLine]
  )

  /**
   * Check if undo is available
   * In VS AI mode: Can only undo when it's player's turn (after AI responded)
   * In PvP mode: Can undo whenever there's history
   * Note: We don't check aiMoveScheduledRef here to avoid ref access during render;
   * the undoMove function handles that check internally.
   */
  const canUndo =
    gameState.status === 'playing' &&
    gameState.undoHistory.length > 0 &&
    (gameState.mode === 'pvp' || gameState.currentPlayer === 1)

  // The opponent is choosing a reply; the board waits
  const isThinking =
    gameState.mode === 'pvc' && gameState.status === 'playing' && gameState.currentPlayer === 2

  return {
    gameState,
    isThinking,
    handleCellClick,
    startNewGame,
    changeDifficulty,
    undoMove,
    canUndo,
    isLastPlaced,
    isWinningPosition,
  }
}

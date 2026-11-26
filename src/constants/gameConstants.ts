/**
 * Game Constants
 * Centralized constants for Tic-Tac-Toe game configuration
 */

// =============================================================================
// AI Configuration
// =============================================================================

/**
 * The opponent's reply lands no sooner than this after the player's move (ms).
 * The search is near instant, so this is the whole pause; a slower search is not padded.
 */
export const AI_REPLY_MIN_MS = 600

/** The game-over dialog waits for the last mark and the winning stroke to finish drawing (ms) */
export const GAME_OVER_DIALOG_DELAY_MS = 750

// =============================================================================
// Scoring Values for Minimax AI
// =============================================================================

/** Score for AI winning */
export const SCORE_AI_WIN = 10

/** Score for player winning (negative for AI) */
export const SCORE_PLAYER_WIN = -10

/** Score for a draw */
export const SCORE_DRAW = 0

// =============================================================================
// Medium AI Configuration
// =============================================================================

/** Probability that medium AI makes the optimal move */
export const MEDIUM_AI_OPTIMAL_CHANCE = 0.7

/** Probability that medium AI makes a random move */
export const MEDIUM_AI_RANDOM_CHANCE = 0.3

// =============================================================================
// Board Configuration
// =============================================================================

/** Center position (strategic advantage) */
export const CENTER_POSITION = { row: 1, col: 1 }

/** Corner positions (strategic advantage) */
export const CORNER_POSITIONS = [
  { row: 0, col: 0 },
  { row: 0, col: 2 },
  { row: 2, col: 0 },
  { row: 2, col: 2 },
]

/** Edge positions (least strategic) */
export const EDGE_POSITIONS = [
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 1, col: 2 },
  { row: 2, col: 1 },
]

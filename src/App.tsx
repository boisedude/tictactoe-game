/**
 * App Component
 * The game page inside an error boundary
 */

import { ErrorBoundary, FallbackProps } from 'react-error-boundary'
import { TicTacToeGame } from './pages/TicTacToeGame'

function ErrorFallback({ error }: FallbackProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="max-w-md rounded-lg border border-destructive bg-card p-6 text-center shadow-lg">
        <h2 className="mb-2 text-2xl font-bold text-destructive">Something went wrong</h2>
        <p className="mb-4 text-muted-foreground">{error instanceof Error ? error.message : 'Unknown error'}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
        >
          Reload Page
        </button>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <TicTacToeGame />
    </ErrorBoundary>
  )
}

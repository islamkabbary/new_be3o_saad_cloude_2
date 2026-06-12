'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body>
        <section className="min-h-screen flex items-center justify-center">
          <div className="text-center px-4">
            <h2 className="text-2xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-gray-500 mb-6">A critical error occurred. Please refresh the page.</p>
            <button onClick={reset} className="btn main-btn">
              Try Again
            </button>
          </div>
        </section>
      </body>
    </html>
  )
}

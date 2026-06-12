'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <section className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center px-4">
        <i className="fa-solid fa-circle-exclamation text-5xl text-red-400 mb-4"></i>
        <h2 className="text-2xl font-semibold mt-4 mb-2">Something went wrong</h2>
        <p className="text-gray-500 mb-6">
          {error?.message || 'An unexpected error occurred. Please try again.'}
        </p>
        <button onClick={reset} className="btn main-btn">
          Try Again
        </button>
      </div>
    </section>
  )
}

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Search — Be3ly',
  description: 'Search for ads across all categories on Be3ly.',
}

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

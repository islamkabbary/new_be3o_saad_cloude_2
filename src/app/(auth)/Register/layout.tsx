import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Register — Be3ly',
  description: 'Create a free Be3ly account to start buying and selling.',
}

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

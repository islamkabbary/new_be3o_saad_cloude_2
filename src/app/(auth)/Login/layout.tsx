import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Login — Be3ly',
  description: 'Sign in to your Be3ly account to manage your ads and messages.',
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us — Be3ly',
  description: 'Get in touch with the Be3ly support team.',
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

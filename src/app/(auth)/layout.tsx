import type { ReactNode } from 'react'
import AuthTopbar from '../_components/AuthTopbar'
import Footer from '../_mainlayout/_footer/page'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthTopbar />
      <main id="main" className="min-h-screen">
        {children}
      </main>
      <Footer />
    </>
  )
}

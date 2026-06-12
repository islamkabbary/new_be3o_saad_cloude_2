import type { ReactNode } from 'react'
import Navbar from '../_mainlayout/_navbar/page'
import Footer from '../_mainlayout/_footer/page'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  )
}

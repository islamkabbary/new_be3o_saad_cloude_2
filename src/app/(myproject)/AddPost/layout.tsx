import type { ReactNode } from 'react'
import PostAdProvider from '@/app/Context/PostAdContext'

export default function AddPostLayout({ children }: { children: ReactNode }) {
  return (
    <PostAdProvider>
      <main id="main" className="container-x py-8">
        {children}
      </main>
    </PostAdProvider>
  )
}

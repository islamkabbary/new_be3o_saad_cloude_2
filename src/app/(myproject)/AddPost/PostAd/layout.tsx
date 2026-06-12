import type { ReactNode } from 'react'
import PostAdShell from '@/app/_components/PostAdShell'

export default function PostAdLayout({ children }: { children: ReactNode }) {
  return <PostAdShell>{children}</PostAdShell>
}

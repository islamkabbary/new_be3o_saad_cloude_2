import type { ReactNode } from 'react'
import AccountSidebar from '@/app/_components/AccountSidebar'
import VerifyEmailBanner from '@/app/_components/VerifyEmailBanner'

interface Props {
  children: ReactNode
}

export default function AccountShell({ children }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[322px_minmax(0,1fr)] gap-6 items-start">
      <AccountSidebar />
      <div>
        <VerifyEmailBanner />
        {children}
      </div>
    </div>
  )
}

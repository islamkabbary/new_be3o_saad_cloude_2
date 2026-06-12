'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { authService } from '@/services/auth.service'
import { userService } from '@/services/user.service'
import { registerPushOnLogin, unregisterPushLocal } from '@/lib/pushRegistration'
import type { User } from '@/types/user'

export type { User } from '@/types/user'

interface IUserContext {
  isLoggedIn: boolean
  user: User | null
  isLoading: boolean
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>
  setUser: React.Dispatch<React.SetStateAction<User | null>>
  refreshProfile: () => Promise<void>
  logout: () => Promise<void>
}

export const UserContext = createContext<IUserContext>({
  isLoggedIn: false,
  user: null,
  isLoading: true,
  setIsLoggedIn: () => {},
  setUser: () => {},
  refreshProfile: async () => {},
  logout: async () => {},
})

export function useUser() {
  return useContext(UserContext)
}

export default function UserContextProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshProfile = useCallback(async () => {
    try {
      const res = await userService.getProfile()
      if (res?.success && res?.data) {
        setUser(res.data)
      }
    } catch {
      // Non-critical — UI falls back to generic greeting if profile fails
    }
  }, [])

  useEffect(() => {
    const hasToken = !!localStorage.getItem('userToken')
    setIsLoggedIn(hasToken)
    if (hasToken) {
      refreshProfile()
      // Best-effort: re-register push token if user previously granted permission.
      registerPushOnLogin().catch(() => undefined)
    }
    setIsLoading(false)
  }, [refreshProfile])

  const logout = useCallback(async () => {
    unregisterPushLocal()
    setIsLoggedIn(false)
    setUser(null)
    try {
      await authService.logout()
    } catch (err) {
      console.error('[Auth] Logout failed:', err)
    }
  }, [])

  return (
    <UserContext.Provider
      value={{ isLoggedIn, user, isLoading, setIsLoggedIn, setUser, refreshProfile, logout }}
    >
      {children}
    </UserContext.Provider>
  )
}

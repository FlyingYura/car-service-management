import { useEffect, useState } from 'react'
import { isAdminEmail, subscribeToAuthState } from '../firebase/auth'
import { getUserProfile } from '../firebase/users'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeToAuthState(async (nextUser) => {
      setUser(nextUser)
      if (!nextUser) {
        setProfile(null)
        setIsLoading(false)
        return
      }
      const profileDoc = await getUserProfile(nextUser.uid)
      setProfile(profileDoc)
      setIsLoading(false)
    })
    return unsub
  }, [])

  const role = profile?.role || (isAdminEmail(user?.email) ? 'admin' : 'client')

  return { user, profile, role, isAdmin: role === 'admin', isLoading }
}

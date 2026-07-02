import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { getUserProfile, updateUserCars, updateUserProfile } from '../firebase/users'

export function useProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      if (!user?.uid) {
        if (mounted) {
          setProfile(null)
          setIsLoading(false)
        }
        return
      }
      setIsLoading(true)
      const data = await getUserProfile(user.uid)
      if (mounted) {
        setProfile(data)
        setIsLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [user?.uid])

  const saveProfile = async (patch) => {
    if (!user?.uid) return
    await updateUserProfile(user.uid, patch)
    const fresh = await getUserProfile(user.uid)
    setProfile(fresh)
  }

  const saveCars = async (cars) => {
    if (!user?.uid) return
    await updateUserCars(user.uid, cars)
    const fresh = await getUserProfile(user.uid)
    setProfile(fresh)
  }

  return { profile, isLoading, saveProfile, saveCars }
}

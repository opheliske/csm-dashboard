import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'teale-csm-profile'

export interface CsmProfile {
  fullName: string
  email?: string
  photo?: string         // data URL ou URL externe
}

const DEFAULT_PROFILE: CsmProfile = {
  fullName: 'Ophélie Bazard',
  email: 'ophelie@teale.fr',
}

export function useCsmProfile() {
  const [profile, setProfile] = useLocalStorage<CsmProfile>(STORAGE_KEY, DEFAULT_PROFILE)

  const updateProfile = useCallback(
    (patch: Partial<CsmProfile>) => {
      setProfile((prev) => ({ ...prev, ...patch }))
    },
    [setProfile]
  )

  const firstName = profile.fullName.split(/\s+/)[0]
  const initials = profile.fullName
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)

  return { profile, firstName, initials, updateProfile }
}

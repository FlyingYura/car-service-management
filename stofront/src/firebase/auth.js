import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth } from './config'
import { ensureUserProfile } from './users'

const ADMIN_EMAIL = '1@gmail.com'

function resolveRole(email) {
  return email?.toLowerCase() === ADMIN_EMAIL ? 'admin' : 'client'
}

export async function loginWithEmail(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password)
  await ensureUserProfile(result.user, { role: resolveRole(result.user.email), provider: 'password' })
  return result
}

export async function registerWithEmail({ email, password, displayName }) {
  const result = await createUserWithEmailAndPassword(auth, email, password)
  if (displayName) {
    await updateProfile(result.user, { displayName })
  }
  await ensureUserProfile(result.user, {
    displayName: displayName || result.user.displayName || '',
    role: resolveRole(result.user.email),
    provider: 'password',
  })
  return result
}

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider()
  const result = await signInWithPopup(auth, provider)
  await ensureUserProfile(result.user, { role: resolveRole(result.user.email), provider: 'google' })
  return result
}

export function logoutUser() {
  return signOut(auth)
}

export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback)
}

export function isAdminEmail(email) {
  return resolveRole(email) === 'admin'
}

import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './config'

function sanitizeCars(cars = []) {
  return cars
    .filter((car) => car?.vin)
    .map((car, index) => ({
      vin: car.vin.trim().toUpperCase(),
      licensePlate: car.licensePlate || '',
      make: car.make || '',
      model: car.model || '',
      year: Number(car.year || 0),
      isPrimary: Boolean(car.isPrimary || index === 0),
    }))
}

function extractCarVins(cars = []) {
  return cars.map((car) => car.vin).filter(Boolean)
}

export async function ensureUserProfile(user, overrides = {}) {
  if (!user?.uid) return null
  const ref = doc(db, 'users', user.uid)
  const existing = await getDoc(ref)
  const cars = sanitizeCars(overrides.cars || existing.data()?.cars || [])
  const payload = {
    email: user.email || '',
    displayName: overrides.displayName ?? user.displayName ?? '',
    phone: overrides.phone ?? null,
    role: overrides.role || 'client',
    provider: overrides.provider || 'password',
    cars,
    carVins: extractCarVins(cars),
    updatedAt: serverTimestamp(),
  }

  if (existing.exists()) {
    await updateDoc(ref, payload)
  } else {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() })
  }
  return { uid: user.uid, ...payload }
}

export async function getUserProfile(uid) {
  if (!uid) return null
  const snapshot = await getDoc(doc(db, 'users', uid))
  if (!snapshot.exists()) return null
  return { uid: snapshot.id, ...snapshot.data() }
}

export async function updateUserCars(uid, cars) {
  const ref = doc(db, 'users', uid)
  const normalized = sanitizeCars(cars)
  await updateDoc(ref, { cars: normalized, carVins: extractCarVins(normalized), updatedAt: serverTimestamp() })
}

export async function updateUserProfile(uid, data) {
  const ref = doc(db, 'users', uid)
  const safeData = { ...data, updatedAt: serverTimestamp() }
  delete safeData.role
  delete safeData.email
  await updateDoc(ref, safeData)
}

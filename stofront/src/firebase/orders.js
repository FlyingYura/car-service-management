import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from './config'
import { generateOrderId } from '../utils/generateOrderId'

const ordersRef = collection(db, 'orders')

export async function findOrderByTrackingId(trackingId) {
  const normalized = trackingId.trim().toUpperCase()
  const byOrderId = await getDoc(doc(db, 'orders', normalized))
  if (byOrderId.exists()) return { id: byOrderId.id, ...byOrderId.data() }

  const byVin = query(ordersRef, where('vin', '==', normalized))
  const vinSnapshot = await getDocs(byVin)
  const first = vinSnapshot.docs[0]
  if (!first) return null
  return { id: first.id, ...first.data() }
}

export async function getOrderByOrderId(orderId) {
  const docRef = doc(db, 'orders', orderId.trim().toUpperCase())
  const orderDoc = await getDoc(docRef)
  if (!orderDoc.exists()) return null
  return { id: orderDoc.id, ...orderDoc.data() }
}

export async function listOrders() {
  const snapshot = await getDocs(query(ordersRef, orderBy('createdAt', 'desc')))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function listOrdersByClientUid(uid) {
  const snapshot = await getDocs(query(ordersRef, where('client.uid', '==', uid), orderBy('updatedAt', 'desc')))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function listOrdersByVins(vins = []) {
  const valid = vins.map((vin) => vin.trim().toUpperCase()).filter(Boolean).slice(0, 10)
  if (!valid.length) return []
  const snapshot = await getDocs(query(ordersRef, where('vin', 'in', valid), orderBy('updatedAt', 'desc')))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function createOrder(payload) {
  const orderId = generateOrderId()
  await setDoc(doc(db, 'orders', orderId), {
    ...payload,
    vin: payload.vin.trim().toUpperCase(),
    orderId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return orderId
}

export async function updateOrder(orderId, patch) {
  const ref = doc(db, 'orders', orderId.trim().toUpperCase())
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() })
}

export async function addOrderComment(orderId, comment) {
  const orderDocRef = doc(db, 'orders', orderId)
  const orderDoc = await getDoc(orderDocRef)
  if (!orderDoc.exists()) return
  const previousComments = orderDoc.data().masterComments || []
  await updateDoc(orderDocRef, {
    masterComments: [...previousComments, { ...comment, createdAt: new Date().toISOString() }],
    updatedAt: serverTimestamp(),
  })
}

export function calculateTotalCost(costs = []) {
  return costs.reduce((sum, item) => sum + Number(item.price || 0), 0)
}

export async function deleteOrder(orderId) {
  const ref = doc(db, 'orders', orderId.trim().toUpperCase())
  await deleteDoc(ref)
}

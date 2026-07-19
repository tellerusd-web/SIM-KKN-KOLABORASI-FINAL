/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { collection, onSnapshot, setDoc, doc, getDocs, writeBatch, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

/**
 * Seeding helper: If a collection is empty, seed it with initial fallback data.
 */
export async function initializeCollectionWithFallback<T extends { id: string }>(
  collectionName: string,
  initialData: T[]
) {
  try {
    const colRef = collection(db, collectionName);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty && initialData.length > 0) {
      console.log(`Collection ${collectionName} is empty. Seeding with initial data...`);
      // Use batches to save multiple items efficiently
      const batch = writeBatch(db);
      initialData.forEach((item) => {
        const docRef = doc(colRef, item.id);
        batch.set(docRef, item);
      });
      await batch.commit();
      console.log(`Successfully seeded ${initialData.length} documents into ${collectionName}`);
    }
  } catch (error) {
    console.error(`Error seeding collection ${collectionName}:`, error);
  }
}

/**
 * Live subscribe helper: Subscribes to document updates in real-time.
 */
export function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  onUpdate: (items: T[]) => void
) {
  const colRef = collection(db, collectionName);
  return onSnapshot(colRef, (snapshot) => {
    const items: T[] = [];
    snapshot.forEach((docSnap) => {
      items.push(docSnap.data() as T);
    });
    onUpdate(items);
  }, (err) => {
    console.error(`Error subscribing to ${collectionName}:`, err);
  });
}

/**
 * Saves or updates a document in Firestore.
 */
export async function saveDocument<T extends { id: string }>(collectionName: string, item: T) {
  try {
    const docRef = doc(db, collectionName, item.id);
    await setDoc(docRef, item);
  } catch (error) {
    console.error(`Error saving document in ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Deletes a document from Firestore.
 */
export async function deleteDocument(collectionName: string, id: string) {
  try {
    const docRef = doc(db, collectionName, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`Error deleting document from ${collectionName}:`, error);
    throw error;
  }
}

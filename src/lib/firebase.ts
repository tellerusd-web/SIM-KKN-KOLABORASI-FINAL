/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || "AIzaSyD4RSDzP2ajxc3VhrN3ZpJv_sliFvh9BAA",
  authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || "encoded-zodiac-t4dh4.firebaseapp.com",
  projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || "encoded-zodiac-t4dh4",
  storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || "encoded-zodiac-t4dh4.firebasestorage.app",
  messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID || "915172368678",
  appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || "1:915172368678:web:294c811d10efc8f690a1e7"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore using the designated custom database ID
export const db = getFirestore(app, "ai-studio-simkknkolaborasi-f6f9ecfe-2f1b-4850-8dd7-6bc7ee294285");

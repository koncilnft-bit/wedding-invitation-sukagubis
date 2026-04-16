import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCp5xa6LjaH5jC0lhM-hLOU1JlMWEQDp_g",
  authDomain: "invitation-wedding-4385c.firebaseapp.com",
  projectId: "invitation-wedding-4385c",
  storageBucket: "invitation-wedding-4385c.firebasestorage.app",
  messagingSenderId: "712896445069",
  appId: "1:712896445069:web:7401b916658b5bd31e40c4",
  measurementId: "G-YPSVY5ZF3W"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Initialize analytics only in browser
let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export interface RsvpEntry {
  nama: string;
  ucapan: string;
  status: 'hadir' | 'tidak';
  createdAt: ReturnType<typeof serverTimestamp>;
}

export async function submitRsvp(data: { nama: string; ucapan: string; status: 'hadir' | 'tidak' }) {
  const docRef = await addDoc(collection(db, 'rsvp'), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getRsvpList() {
  const q = query(collection(db, 'rsvp'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export { db, analytics };

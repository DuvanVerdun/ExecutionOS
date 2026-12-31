import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/** The public identifiers of the Firebase project. They are not secrets: the Firestore rules protect the data. */
const app = initializeApp({
    apiKey: 'AIzaSyApxtoJ_BPDepMBSRmclkYbuBUqcF9SNaQ',
    authDomain: 'executionos-f62a4.firebaseapp.com',
    projectId: 'executionos-f62a4',
    storageBucket: 'executionos-f62a4.firebasestorage.app',
    messagingSenderId: '304917121921',
    appId: '1:304917121921:web:a14c84b720f589635fb680'
});

export const auth = getAuth(app);

export const database = getFirestore(app);

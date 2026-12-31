import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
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

/** The sign-in is kept on the phone, so it survives closing the app. */
export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

export const database = getFirestore(app);

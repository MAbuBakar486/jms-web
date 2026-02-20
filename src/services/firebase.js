// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCh0GuycG2ldi_UT_TEwNwgwWTXSFpQYfg",
  authDomain: "jms-jaranwala076.firebaseapp.com",
  projectId: "jms-jaranwala076",
  storageBucket: "jms-jaranwala076.firebasestorage.app",
  messagingSenderId: "357806761282",
  appId: "1:357806761282:web:a5ae68473fd52d05ec94db",
  measurementId: "G-YGFFZHLG1Y"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

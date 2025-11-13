// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyBzS4RC6mWy2aVMp7_GGV08RmfhsWK13iQ",
  authDomain: "eaglechat-68399.firebaseapp.com",
  projectId: "eaglechat-68399",
  storageBucket: "eaglechat-68399.firebasestorage.app",
  messagingSenderId: "438545470701",
  appId: "1:438545470701:web:6d399bf7de6e6c271468e4",
  measurementId: "G-LPSJ5QSJ0E"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

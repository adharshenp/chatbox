// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // 🔹 add this

const firebaseConfig = {
  apiKey: "AIzaSyD8_52XF4wYU5NN8DLCzeRiWtQflJc69LA",
  authDomain: "chat-app1-ef2f7.firebaseapp.com",
  projectId: "chat-app1-ef2f7",
  storageBucket: "chat-app1-ef2f7.firebasestorage.app",
  messagingSenderId: "970101515511",
  appId: "1:970101515511:web:be90bf048ddd8acec91ff2",
  measurementId: "G-SEJB1XP3SE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firestore
const db = getFirestore(app);

// Authentication 🔹
const auth = getAuth(app);

export { db, auth }; // 🔹 export auth also




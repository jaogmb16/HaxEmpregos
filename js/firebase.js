import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyAxZrisDwc7zJAFl5I6kdIgPN9QlyZi7vs",
  authDomain: "hax-empregos-94bcd.firebaseapp.com",
  projectId: "hax-empregos-94bcd",
  storageBucket: "hax-empregos-94bcd.firebasestorage.app",
  messagingSenderId: "792418145431",
  appId: "1:792418145431:web:1e245267d09452373dc5d2",
  measurementId: "G-9GERGP7G23"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, db, auth, storage };

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, getDocs, updateDoc, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCdolTdEaf4MlmIQ5VQUVq1Kb4xJUg6vlE",
    authDomain: "eco-collect-c122a.firebaseapp.com",
    projectId: "eco-collect-c122a",
    storageBucket: "eco-collect-c122a.firebasestorage.app",
    messagingSenderId: "596466105012",
    appId: "1:596466105012:web:4c38f7af066115976db5e1"
};

const app = initializeApp(firebaseConfig);
window.auth = getAuth(app);
window.db = getFirestore(app);
window.fbCreateUser = createUserWithEmailAndPassword;
window.fbSignIn = signInWithEmailAndPassword;
window.fbSignOut = signOut;
window.fbOnAuthStateChanged = onAuthStateChanged;
window.fbSetDoc = setDoc;
window.fbGetDoc = getDoc;
window.fbUpdateDoc = updateDoc;
window.fbDoc = doc;
window.fbCollection = collection;
window.fbAddDoc = addDoc;
window.fbGetDocs = getDocs;
window.fbQuery = query;
window.fbOrderBy = orderBy;
window.fbLimit = limit;

if (typeof window.initApp === 'function') { window.initApp(); } else { window.firebaseReady = true; }
// public/javascripts/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
// (Opcional Firestore) import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyC6jI9lBUbHzVId1Lr_v-_lYoC7pOmoq80",
    authDomain: "salud-eebfe.firebaseapp.com",
    projectId: "salud-eebfe",
    storageBucket: "salud-eebfe.firebasestorage.app",
    messagingSenderId: "273590285385",
    appId: "1:273590285385:web:76b079c152ca06bb873b98",
    measurementId: "G-K3DB6JDX5S",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// const db = getFirestore(app);

export { app, auth /*, db */ };

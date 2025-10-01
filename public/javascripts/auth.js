// public/javascripts/auth.js
// SDKs desde CDN (no necesitas build tools)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ⚙️ Config de tu proyecto (la que me pasaste)
const firebaseConfig = {
    apiKey: "AIzaSyC6jI9lBUbHzVId1Lr_v-_lYoC7pOmoq80",
    authDomain: "salud-eebfe.firebaseapp.com",
    projectId: "salud-eebfe",
    storageBucket: "salud-eebfe.firebasestorage.app",
    messagingSenderId: "273590285385",
    appId: "1:273590285385:web:76b079c152ca06bb873b98",
    measurementId: "G-K3DB6JDX5S",
};

// 🚀 Inicializa Firebase y Auth
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// 🧩 Referencias a tu formulario actual
const form = document.querySelector("form");
const emailInput = document.getElementById("username"); // usa email aquí
const passInput = document.getElementById("password");
const privacyChk = document.getElementById("privacy-acceptance");

// 🔐 Login + creación de cookie de sesión en tu backend (ruta /sessionLogin)
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!privacyChk.checked) {
        alert("⚠️ Debes aceptar el Aviso de Privacidad para continuar.");
        privacyChk.focus();
        return;
    }

    const email = emailInput.value.trim();
    const password = passInput.value;

    try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await cred.user.getIdToken(true);

        const resp = await fetch("/sessionLogin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
        });

        if (!resp.ok) throw new Error("No se pudo crear la sesión");

        // Redirige a tu panel protegido
        window.location.href = "/panel";
    } catch (err) {
        console.error(err);
        alert("Inicio de sesión fallido. Verifica tus credenciales.");
    }
});

// 👀 Opcional: escuchar estado del usuario (solo UI; la seguridad va en backend)
onAuthStateChanged(auth, (user) => {
    console.log("Auth state:", !!user);
});

// 🚪 Cerrar sesión (puedes llamarlo desde un botón en el panel)
window.logout = async function () {
    await fetch("/sessionLogout", { method: "POST" }); // limpia cookie en backend
    await signOut(auth); // cierra sesión en cliente
    window.location.href = "/";
};

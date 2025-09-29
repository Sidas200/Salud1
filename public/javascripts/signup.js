// public/javascripts/signup.js
import { auth } from "./firebase-config.js";
import {
    createUserWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById("signup-form");
const emailInput = document.getElementById("signup-email");
const passInput  = document.getElementById("signup-password");
const privacyChk = document.getElementById("privacy-acceptance");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!privacyChk.checked) {
        alert("Debes aceptar el Aviso de Privacidad.");
        return;
    }

    const email = emailInput.value.trim();
    const password = passInput.value;

    try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);

        // ID token del usuario recién creado
        const idToken = await cred.user.getIdToken(true);

        // Intercambiar por cookie de sesión en el backend
        const resp = await fetch("/sessionLogin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
        });

        if (!resp.ok) throw new Error("No se pudo crear la sesión");

        // Redirige al panel protegido
        window.location.href = "/panel";
    } catch (err) {
        console.error(err);
        alert("Error en el registro: " + (err?.message || "inténtalo de nuevo"));
        // Seguridad: cierra sesión en cliente si algo quedó a medias
        try { await signOut(auth); } catch {}
    }
});

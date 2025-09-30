// public/javascripts/signup.js
import { auth } from "./firebase-config.js";
import {
    createUserWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById("signup-form");
const emailInput = document.getElementById("signup-email");
const passInput = document.getElementById("signup-password");
const privacyChk = document.getElementById("privacy-acceptance");

// Nuevos campos del formulario
const nombreInput = document.getElementById("nombre");
const edadInput = document.getElementById("edad");
const sexoInput = document.getElementById("sexo");
const telefonoInput = document.getElementById("telefono");
const curpInput = document.getElementById("curp");
const direccionInput = document.getElementById("direccion");
const contactoNombreInput = document.getElementById("contacto-nombre");
const contactoParentescoInput = document.getElementById("contacto-parentesco");
const contactoTelefonoInput = document.getElementById("contacto-telefono");

// Validación de CURP
function validarCURP(curp) {
    const regex = /^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[A-Z0-9]{2}$/;
    return regex.test(curp.toUpperCase());
}

// Validación de teléfono mexicano
function validarTelefono(telefono) {
    const regex = /^[0-9]{10}$/;
    const cleanPhone = telefono.replace(/[^0-9]/g, '');
    return regex.test(cleanPhone);
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!privacyChk.checked) {
        alert("Debes aceptar el Aviso de Privacidad.");
        return;
    }

    // Validaciones adicionales
    const curp = curpInput.value.trim().toUpperCase();
    if (!validarCURP(curp)) {
        alert("El CURP no tiene un formato válido.");
        return;
    }

    const telefono = telefonoInput.value.trim();
    if (!validarTelefono(telefono)) {
        alert("El teléfono debe tener 10 dígitos.");
        return;
    }

    const contactoTelefono = contactoTelefonoInput.value.trim();
    if (!validarTelefono(contactoTelefono)) {
        alert("El teléfono del contacto de emergencia debe tener 10 dígitos.");
        return;
    }

    const email = emailInput.value.trim();
    const password = passInput.value;

    // Recopilar todos los datos del formulario
    const userData = {
        nombre: nombreInput.value.trim(),
        edad: parseInt(edadInput.value),
        sexo: sexoInput.value,
        telefono: telefono,
        curp: curp,
        direccion: direccionInput.value.trim(),
        email: email,
        contactoEmergencia: {
            nombre: contactoNombreInput.value.trim(),
            parentesco: contactoParentescoInput.value,
            telefono: contactoTelefono
        }
    };

    try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);

        // ID token del usuario recién creado
        const idToken = await cred.user.getIdToken(true);

        // Intercambiar por cookie de sesión en el backend
        const resp = await fetch("/sessionLogin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                idToken,
                userData: userData // Enviar datos adicionales
            }),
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

// Formatear teléfonos automáticamente
telefonoInput.addEventListener('input', function(e) {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 10) value = value.substring(0, 10);
    e.target.value = value;
});

contactoTelefonoInput.addEventListener('input', function(e) {
    let value = e.target.value.replace(/[^0-9]/g, '');
    if (value.length > 10) value = value.substring(0, 10);
    e.target.value = value;
});

// Formatear CURP automáticamente
curpInput.addEventListener('input', function(e) {
    let value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (value.length > 18) value = value.substring(0, 18);
    e.target.value = value;
});

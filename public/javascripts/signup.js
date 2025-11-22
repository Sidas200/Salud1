// public/javascripts/signup.js
import { auth } from "./firebase-config.js";
import {
    createUserWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById("signup-form");
const emailInput = document.getElementById("signup-email");
const passInput = document.getElementById("signup-password");
const passConfirmInput = document.getElementById("signup-password-confirm");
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

// Validación de correo electrónico
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validación de contraseña robusta (mínimo 10 caracteres)
function validarContrasena(contrasena) {
    const minLength = 10; // Cambiado a 10 caracteres mínimo
    const hasLetters = /[a-zA-Z]/.test(contrasena);
    const hasNumbers = /\d/.test(contrasena);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(contrasena);
    
    const errors = [];
    
    if (contrasena.length < minLength) {
        errors.push(`Mínimo ${minLength} caracteres`);
    }
    if (!hasLetters) {
        errors.push('Al menos una letra (mayúscula o minúscula)');
    }
    if (!hasNumbers) {
        errors.push('Al menos un número');
    }
    if (!hasSpecialChar) {
        errors.push('Al menos un carácter especial (!@#$%^&*...)');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Contraseñas comunes que no se permiten
const contrasenasComunes = [
    'password', '123456', '123456789', 'qwerty', 'abc123', 'password123',
    'admin', 'letmein', 'welcome', 'monkey', '1234567890', 'password1',
    'contraseña', '12345678', 'qwerty123', 'admin123', 'welcome123'
];

function esContrasenaComun(contrasena) {
    return contrasenasComunes.includes(contrasena.toLowerCase());
}

// Validación de coincidencia de contraseñas
function validarCoincidenciaContrasenas(contrasena, confirmacion) {
    return contrasena === confirmacion;
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!privacyChk.checked) {
        alert("⚠️ Debes aceptar el Aviso de Privacidad para continuar.");
        privacyChk.focus();
        return;
    }

    // Validaciones de campos obligatorios (nombre, correo, celular)
    const nombre = nombreInput.value.trim();
    if (!nombre || nombre === '') {
        alert("⚠️ El nombre es obligatorio y no puede estar vacío.");
        nombreInput.focus();
        return;
    }

    const email = emailInput.value.trim();
    if (!email || email === '') {
        alert("⚠️ El correo electrónico es obligatorio y no puede estar vacío.");
        emailInput.focus();
        return;
    }

    // Validar formato de correo electrónico
    if (!validarEmail(email)) {
        alert("⚠️ El correo electrónico no tiene un formato válido.");
        emailInput.focus();
        return;
    }

    const telefono = telefonoInput.value.trim();
    if (!telefono || telefono === '') {
        alert("⚠️ El número de celular es obligatorio y no puede estar vacío.");
        telefonoInput.focus();
        return;
    }

    // Validar teléfono (10 dígitos)
    if (!validarTelefono(telefono)) {
        alert("⚠️ El teléfono debe tener exactamente 10 dígitos.");
        telefonoInput.focus();
        return;
    }

    // Validaciones adicionales
    const curp = curpInput.value.trim().toUpperCase();
    if (curp && !validarCURP(curp)) {
        alert("El CURP no tiene un formato válido.");
        return;
    }

    const contactoTelefono = contactoTelefonoInput.value.trim();
    if (contactoTelefono && !validarTelefono(contactoTelefono)) {
        alert("El teléfono del contacto de emergencia debe tener 10 dígitos.");
        return;
    }

    const password = passInput.value;
    const passwordConfirm = passConfirmInput.value;

    // Validar contraseña robusta
    const passwordValidation = validarContrasena(password);
    if (!passwordValidation.isValid) {
        alert("La contraseña no cumple con los requisitos de seguridad:\n• " + passwordValidation.errors.join('\n• '));
        return;
    }

    // Verificar que no sea una contraseña común
    if (esContrasenaComun(password)) {
        alert("⚠️ Por seguridad, no se permiten contraseñas comunes. Por favor, elige una contraseña más segura.");
        return;
    }

    // Validar coincidencia de contraseñas
    if (!validarCoincidenciaContrasenas(password, passwordConfirm)) {
        alert("⚠️ Las contraseñas no coinciden. Por favor, verifica que ambas contraseñas sean idénticas.");
        passConfirmInput.focus();
        return;
    }

    // Recopilar todos los datos del formulario
    const userData = {
        nombre: nombre,
        edad: parseInt(edadInput.value),
        sexo: sexoInput.value,
        telefono: telefono,
        curp: curp || null,
        direccion: direccionInput.value.trim() || null,
        email: email,
        contactoEmergencia: {
            nombre: contactoNombreInput.value.trim() || null,
            parentesco: contactoParentescoInput.value || null,
            telefono: contactoTelefono || null
        }
    };

    try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);

        // ID token del usuario recién creado
        const idToken = await cred.user.getIdToken(true);

        // Intercambiar por cookie de sesión en el backend
        const resp = await fetch("/sessionSignup", {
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

// Indicador visual de fortaleza de contraseña
passInput.addEventListener('input', function(e) {
    const password = e.target.value;
    const validation = validarContrasena(password);
    
    // Actualizar indicadores visuales
    const requirements = {
        'req-length': password.length >= 8,
        'req-upper': /[A-Z]/.test(password),
        'req-lower': /[a-z]/.test(password),
        'req-number': /\d/.test(password),
        'req-special': /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
    };
    
    Object.keys(requirements).forEach(reqId => {
        const element = document.getElementById(reqId);
        const icon = element.querySelector('span');
        if (requirements[reqId]) {
            icon.textContent = '✓';
            icon.className = 'w-4 h-4 mr-2 text-green-500';
            element.className = 'flex items-center text-green-600';
        } else {
            icon.textContent = '•';
            icon.className = 'w-4 h-4 mr-2 text-gray-400';
            element.className = 'flex items-center text-gray-500';
        }
    });

    // Actualizar indicador de coincidencia si ya hay texto en confirmación
    if (passConfirmInput.value) {
        actualizarIndicadorCoincidencia();
    }
});

// Indicador visual de coincidencia de contraseñas
function actualizarIndicadorCoincidencia() {
    const password = passInput.value;
    const passwordConfirm = passConfirmInput.value;
    const matchDiv = document.getElementById('password-match');
    const matchIcon = document.getElementById('match-icon');
    const matchText = document.getElementById('match-text');
    
    if (passwordConfirm.length > 0) {
        matchDiv.classList.remove('hidden');
        
        if (password === passwordConfirm) {
            matchIcon.textContent = '✓';
            matchIcon.className = 'w-4 h-4 mr-2 text-green-500';
            matchText.textContent = 'Las contraseñas coinciden';
            matchText.className = 'text-green-600';
        } else {
            matchIcon.textContent = '✗';
            matchIcon.className = 'w-4 h-4 mr-2 text-red-500';
            matchText.textContent = 'Las contraseñas no coinciden';
            matchText.className = 'text-red-600';
        }
    } else {
        matchDiv.classList.add('hidden');
    }
}

// Event listener para el campo de confirmación
passConfirmInput.addEventListener('input', actualizarIndicadorCoincidencia);

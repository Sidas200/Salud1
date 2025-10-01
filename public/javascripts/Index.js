document.addEventListener('DOMContentLoaded', () => {
    const privacyLink = document.getElementById('privacy-link');
    const privacyModal = document.getElementById('privacy-modal');
    const closeButton = document.querySelector('.close-button');
    const registerButton = document.getElementById('register');

    // Funcionalidad del modal de privacidad
    privacyLink.addEventListener('click', (e) => {
        e.preventDefault();
        privacyModal.style.display = 'flex';
    });

    closeButton.addEventListener('click', () => {
        privacyModal.style.display = 'none';
    });

    privacyModal.addEventListener('click', (e) => {
        if (e.target === privacyModal) {
            privacyModal.style.display = 'none';
        }
    });

    // Funcionalidad del botón de registro
    registerButton.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = '/signup';
    });
});

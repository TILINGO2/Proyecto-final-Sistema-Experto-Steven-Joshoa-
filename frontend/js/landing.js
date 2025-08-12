// js/landing.js

document.addEventListener('DOMContentLoaded', function() {
    const startBtn = document.getElementById('start-btn');
    const doctorAvatar = document.getElementById('doctor-avatar');
    const doctorSpeech = document.getElementById('doctor-speech');
    
    // Navegación al diagnóstico
    if (startBtn) {
        startBtn.addEventListener('click', function() {
            window.location.href = 'vitascan.html';
        });
    }

    // Interacción con el doctor
    const messages = [
        "¡Hola! Soy el Dr. VitaScan. Estoy aquí para ayudarte con tu diagnóstico respiratorio.",
        "Responde honestamente sobre tus síntomas para obtener el mejor diagnóstico posible.",
        "Mi sistema experto analiza tus respuestas usando inteligencia artificial médica.",
        "¡Tu salud es importante! No dudes en consultar a un médico real si es necesario.",
        "¿Listo para comenzar? ¡Haz clic en 'Comenzar diagnóstico'!"
    ];
    
    let currentMessage = 0;
    
    // Mostrar burbuja automáticamente después de que aparezca el doctor
    setTimeout(() => {
        doctorSpeech.classList.add('show');
    }, 3500);

    // Interacción al hacer clic en el doctor
    if (doctorAvatar) {
        doctorAvatar.addEventListener('click', function() {
            currentMessage = (currentMessage + 1) % messages.length;
            doctorSpeech.textContent = messages[currentMessage];
            
            // Efecto de parpadeo al cambiar mensaje
            doctorSpeech.classList.remove('show');
            setTimeout(() => {
                doctorSpeech.classList.add('show');
            }, 150);
        });
    }

    // Ocultar burbuja después de un tiempo
    setTimeout(() => {
        if (doctorSpeech.classList.contains('show')) {
            doctorSpeech.classList.remove('show');
        }
    }, 8000);
});

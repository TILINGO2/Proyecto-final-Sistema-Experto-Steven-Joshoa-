// js/app.js

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('sintomas-form');
    const resultDiv = document.getElementById('resultado');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        resultDiv.innerHTML = '<em>Procesando...</em>';

        // Recolectar síntomas seleccionados
        const sintomas = Array.from(document.querySelectorAll('input[name="sintoma"]:checked')).map(cb => cb.value);

        // Llamar a la API de Prolog
        try {
            const response = await fetch('http://localhost:8080/diagnostico', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sintomas })
            });
            const data = await response.json();
            if (data.diagnostico && data.diagnostico !== 'sin_diagnostico') {
                resultDiv.innerHTML = `<strong>Diagnóstico:</strong> ${data.diagnostico}`;
            } else {
                resultDiv.innerHTML = 'No se pudo determinar un diagnóstico específico.';
            }
        } catch (err) {
            resultDiv.innerHTML = 'Error al conectar con el servidor Prolog.';
        }
    });
});

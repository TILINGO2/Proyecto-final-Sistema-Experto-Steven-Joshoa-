// js/diagnostic.js - Lógica del doctor conversacional

class DiagnosticChat {
    constructor() {
        this.currentStep = 0;
        this.userInfo = {};
        this.symptoms = [];
        this.messagesContainer = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('send-btn');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.progressFill = document.getElementById('progress-fill');
        
        this.steps = [
            { type: 'greeting', progress: 10 },
            { type: 'name', progress: 20 },
            { type: 'lastname', progress: 30 },
            { type: 'age', progress: 40 },
            { type: 'duration', progress: 50 },
            { type: 'symptoms', progress: 70 },
            { type: 'diagnosis', progress: 100 }
        ];
        
        this.currentStep = 0; // Empezamos en greeting
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.startConversation();
    }
    
    setupEventListeners() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }
    
    startConversation() {
        setTimeout(() => {
            this.addDoctorMessage("¡Hola! Soy el Dr. VitaScan, tu asistente médico virtual especializado en diagnósticos respiratorios. 👋");
            setTimeout(() => {
                this.addDoctorMessage("Utilizo inteligencia artificial avanzada para analizar síntomas y proporcionar evaluaciones médicas precisas.");
                setTimeout(() => {
                    this.addDoctorMessage("Para comenzar con tu evaluación, necesito algunos datos básicos. ¿Cuál es tu nombre completo?");
                    this.currentStep = 1; // Cambiar a 'name'
                    this.updateProgress(10);
                }, 2000);
            }, 1500);
        }, 1000);
    }
    
    sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message) return;
        
        this.addUserMessage(message);
        this.chatInput.value = '';
        this.processUserInput(message);
    }
    
    addDoctorMessage(text, options = null) {
        this.showTyping();
        
        setTimeout(() => {
            this.hideTyping();
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message doctor';
            
            // Mejorar el formato del texto
            const formattedText = this.formatMedicalText(text);
            messageDiv.innerHTML = formattedText;
            
            if (options) {
                const optionsDiv = document.createElement('div');
                optionsDiv.className = 'option-buttons';
                options.forEach(option => {
                    const btn = document.createElement('button');
                    btn.className = 'option-btn';
                    btn.textContent = option.text;
                    btn.onclick = () => {
                        this.addUserMessage(option.text);
                        this.processUserInput(option.value || option.text);
                    };
                    optionsDiv.appendChild(btn);
                });
                messageDiv.appendChild(optionsDiv);
            }
            
            this.messagesContainer.appendChild(messageDiv);
            this.scrollToBottom();
        }, Math.random() * 1000 + 1500);
    }
    
    addUserMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user';
        messageDiv.textContent = text;
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    formatMedicalText(text) {
        // Formatear texto médico para mejor legibilidad
        let formatted = text;
        
        // Formatear títulos con **
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Formatear secciones específicas con clases CSS
        if (text.includes('Información completa del Paciente')) {
            formatted = formatted.replace(/(👤.*?🔬.*?)(?=\*\*|$)/s, '<div class="patient-data">$1</div>');
        }
        
        if (text.includes('Síntomas detectados')) {
            formatted = formatted.replace(/(🔍.*?)(?=\*\*|$)/s, '<div class="symptom-list">$1</div>');
        }
        
        if (text.includes('Diagnóstico:')) {
            formatted = formatted.replace(/(📋.*?)(?=\*\*|$)/s, '<div class="diagnosis-result">$1</div>');
        }
        
        if (text.includes('Tratamiento recomendado')) {
            formatted = formatted.replace(/(⚕️.*?)(?=\*\*|$)/s, '<div class="treatment-info">$1</div>');
        }
        
        // Formatear niveles de urgencia con colores
        formatted = formatted.replace(/🏥.*?ALTA.*?/g, '<div class="urgency-high">🚨 URGENCIA ALTA - ATENCIÓN INMEDIATA</div>');
        formatted = formatted.replace(/🏥.*?MODERADA.*?/g, '<div class="urgency-moderate">⚠️ URGENCIA MODERADA</div>');
        formatted = formatted.replace(/🏥.*?BAJA.*?/g, '<div class="urgency-low">✅ URGENCIA BAJA</div>');
        
        // Formatear listas con viñetas
        formatted = formatted.replace(/^[•-]\s(.+)$/gm, '<div style="margin: 4px 0; padding-left: 16px; line-height: 1.4;">• $1</div>');
        
        // Formatear secciones con emojis importantes
        formatted = formatted.replace(/^(🔬|📋|🔍|⚠️|🏥|👨‍⚕️|⏳|💊|⚕️)\s(.+)$/gm, 
            '<div class="emoji-section"><strong>$1 $2</strong></div>');
        
        // Convertir saltos de línea
        formatted = formatted.replace(/\n/g, '<br>');
        
        // Espaciar secciones principales
        formatted = formatted.replace(/(<div class="[^"]*">)/g, '<br>$1');
        
        return formatted;
    }
    
    processUserInput(input) {
        console.log('Processing input:', input, 'Current step:', this.currentStep, 'Step type:', this.steps[this.currentStep]?.type);
        
        // Si no hay más pasos disponibles, manejamos las acciones finales
        if (this.currentStep >= this.steps.length) {
            this.handleAdditionalInfo(input);
            return;
        }
        
        const currentStepData = this.steps[this.currentStep];
        
        switch (currentStepData.type) {
            case 'name':
                this.userInfo.name = input;
                this.askLastname();
                break;
            case 'lastname':
                this.userInfo.lastname = input;
                this.askAge();
                break;
            case 'age':
                const age = parseInt(input);
                if (isNaN(age) || age < 1 || age > 120) {
                    this.addDoctorMessage("Por favor, ingresa una edad válida (entre 1 y 120 años).");
                    return;
                }
                this.userInfo.age = age;
                this.askDuration();
                break;
            case 'duration':
                this.userInfo.duration = input;
                this.askSymptoms();
                break;
            case 'symptoms':
                this.userInfo.symptomsDescription = input;
                this.activateInteractiveMode();
                break;
            case 'diagnosis':
                this.handleAdditionalInfo(input);
                break;
        }
    }
    
    askName() {
        this.updateProgress(20);
        // Ya no necesitamos hacer nada aquí porque el mensaje ya se envió en startConversation
    }
    
    askLastname() {
        this.currentStep++;
        this.updateProgress(30);
        
        setTimeout(() => {
            this.addDoctorMessage(`Perfecto, ${this.userInfo.name}. 😊`);
            setTimeout(() => {
                this.addDoctorMessage("Ahora necesito tu apellido para completar tu información personal.");
            }, 1500);
        }, 1000);
    }
    
    askAge() {
        this.currentStep++;
        this.updateProgress(40);
        
        setTimeout(() => {
            this.addDoctorMessage(`Excelente, ${this.userInfo.name} ${this.userInfo.lastname}.`);
            setTimeout(() => {
                this.addDoctorMessage("Para personalizar mi análisis médico, ¿cuál es tu edad?");
            }, 1500);
        }, 1000);
    }
    
    askDuration() {
        this.currentStep++;
        this.updateProgress(50);
        
        const ageGroup = parseInt(this.userInfo.age) < 18 ? 'joven' : 
                        parseInt(this.userInfo.age) > 65 ? 'adulto mayor' : 'adulto';
        
        setTimeout(() => {
            this.addDoctorMessage(`Entendido, tienes ${this.userInfo.age} años. Esto me ayuda a evaluar mejor tus síntomas como ${ageGroup}.`);
            setTimeout(() => {
                this.addDoctorMessage("Una pregunta importante: ¿Hace cuánto tiempo tienes estos síntomas? (Por ejemplo: 2 días, 1 semana, etc.)");
            }, 1500);
        }, 1000);
    }
    
    askSymptoms() {
        console.log('askSymptoms called');
        this.currentStep++;
        this.updateProgress(70);
        
        setTimeout(() => {
            this.addDoctorMessage(`Perfecto, ${this.userInfo.name}. Has tenido síntomas durante ${this.userInfo.duration}.`);
            setTimeout(() => {
                this.addDoctorMessage("Bien, con esta información ya podemos pasar a tu diagnóstico.");
                setTimeout(() => {
                    this.addDoctorMessage("Ahora voy a activar el sistema interactivo para que puedas seleccionar tus síntomas de forma más precisa...");
                    setTimeout(() => {
                        console.log('About to call activateInteractiveMode');
                        this.activateInteractiveMode();
                    }, 2000);
                }, 1500);
            }, 1500);
        }, 1000);
    }
    
    activateInteractiveMode() {
        console.log('Activating interactive mode...');
        // Ocultar el chat y mostrar la interfaz interactiva
        const chatContainer = document.getElementById('chat-container');
        if (chatContainer) {
            chatContainer.style.display = 'none';
            console.log('Chat container hidden');
        } else {
            console.error('Chat container not found!');
        }
        this.showInteractiveSymptomSelector();
    }
    
    showInteractiveSymptomSelector() {
        console.log('Creating interactive symptom selector...');
        // Crear la interfaz interactiva de síntomas
        const interactiveContainer = document.createElement('div');
        interactiveContainer.id = 'interactive-container';
        interactiveContainer.innerHTML = `
            <div class="interactive-header">
                <div class="doctor-info">
                    <img src="images/doctor.svg" alt="Doctor" class="doctor-avatar">
                    <div>
                        <h2>Dr. VitaScan - Sistema Experto</h2>
                        <p>Evaluación médica completa - Síntomas, factores de riesgo y exámenes</p>
                    </div>
                </div>
                <div class="patient-info">
                    <strong>${this.userInfo.name} ${this.userInfo.lastname}</strong> | 
                    ${this.userInfo.age} años | 
                    Síntomas desde: ${this.userInfo.duration}
                </div>
            </div>
            
            <div class="form-sections">
                <!-- Sección de Síntomas -->
                <div class="symptoms-grid">
                    <div class="symptom-category">
                        <h3>🌡️ Fiebre y Temperatura</h3>
                        <label class="symptom-item">
                            <input type="checkbox" value="fiebre"> Fiebre
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="fiebre_alta"> Fiebre alta (>38.5°C)
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="escalofrios"> Escalofríos
                        </label>
                    </div>
                    
                    <div class="symptom-category">
                        <h3>🫁 Tos y Respiración</h3>
                        <label class="symptom-item">
                            <input type="checkbox" value="tos"> Tos
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="tos_seca"> Tos seca
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="tos_persistente"> Tos persistente
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="tos_con_flema"> Tos con flema
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="expectoracion"> Expectoración
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="dificultad_respiratoria"> Dificultad respiratoria
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="dificultad_respiratoria_severa"> Dificultad respiratoria severa
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="sibilancias"> Sibilancias
                        </label>
                    </div>
                    
                    <div class="symptom-category">
                        <h3>💔 Dolor</h3>
                        <label class="symptom-item">
                            <input type="checkbox" value="dolor_pecho"> Dolor pecho
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="dolor_pecho_intenso"> Dolor pecho intenso
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="opresion_pecho"> Opresión pecho
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="dolor_garganta"> Dolor garganta
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="dolor_muscular"> Dolor muscular
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="dolor_cabeza"> Dolor cabeza
                        </label>
                    </div>
                    
                    <div class="symptom-category">
                        <h3>👃 Nariz y Olfato</h3>
                        <label class="symptom-item">
                            <input type="checkbox" value="congestion_nasal"> Congestión nasal
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="estornudos"> Estornudos
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="perdida_olfato"> Pérdida olfato
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="perdida_gusto"> Pérdida gusto
                        </label>
                    </div>
                    
                    <div class="symptom-category">
                        <h3>🏃‍♂️ Estado General</h3>
                        <label class="symptom-item">
                            <input type="checkbox" value="fatiga"> Fatiga
                        </label>
                        <label class="symptom-item">
                            <input type="checkbox" value="confusion_mental"> Confusión mental
                        </label>
                    </div>
                </div>
                
                <!-- Sección de Factores de Riesgo -->
                <div class="risk-factors-section">
                    <h3>⚠️ Factores de Riesgo</h3>
                    <div class="risk-factors-grid">
                        <label class="risk-factor-item">
                            <input type="checkbox" value="alergias"> Alergias conocidas
                        </label>
                        <label class="risk-factor-item">
                            <input type="checkbox" value="fumador"> Fumador
                        </label>
                        <label class="risk-factor-item">
                            <input type="checkbox" value="exposicion_contaminacion"> Exposición a contaminación
                        </label>
                        <label class="risk-factor-item">
                            <input type="checkbox" value="contacto_enfermo"> Contacto con personas enfermas
                        </label>
                    </div>
                </div>
                
                <!-- Sección de Historial Médico -->
                <div class="medical-history-section">
                    <h3>🏥 Historial Médico</h3>
                    <div class="medical-history-grid">
                        <label class="medical-history-item">
                            <input type="checkbox" value="asma_familiar"> Asma familiar
                        </label>
                    </div>
                </div>
                
                <!-- Sección de Exámenes Médicos -->
                <div class="medical-exams-section">
                    <h3>🔬 Exámenes Médicos</h3>
                    <div class="exam-item">
                        <label>
                            <input type="checkbox" id="radiografia-checkbox"> ¿Se realizó radiografía de tórax?
                        </label>
                        <div id="radiografia-result" style="display: none; margin-top: 10px;">
                            <label>
                                <input type="radio" name="radiografia" value="normal"> Normal
                            </label>
                            <label>
                                <input type="radio" name="radiografia" value="anormal"> Anormal
                            </label>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="action-buttons">
                <button id="analyze-symptoms" class="btn-primary" disabled>
                    🔬 Analizar con Sistema Experto Prolog
                </button>
                <button id="back-to-chat" class="btn-secondary">
                    � Volver al Chat
                </button>
            </div>
            
            <div class="selected-data">
                <div class="selected-symptoms">
                    <h4>Síntomas seleccionados:</h4>
                    <div id="symptoms-list"></div>
                </div>
                <div class="selected-risks">
                    <h4>Factores de riesgo:</h4>
                    <div id="risks-list"></div>
                </div>
                <div class="selected-history">
                    <h4>Historial médico:</h4>
                    <div id="history-list"></div>
                </div>
                <div class="selected-exams">
                    <h4>Exámenes:</h4>
                    <div id="exams-list"></div>
                </div>
            </div>
        `;
        
        document.body.appendChild(interactiveContainer);
        console.log('Interactive container added to DOM');
        this.setupInteractiveEvents();
    }
    
    setupInteractiveEvents() {
        const checkboxes = document.querySelectorAll('#interactive-container input[type="checkbox"]');
        const analyzeBtn = document.getElementById('analyze-symptoms');
        const backBtn = document.getElementById('back-to-chat');
        const symptomsList = document.getElementById('symptoms-list');
        const radiografiaCheckbox = document.getElementById('radiografia-checkbox');
        const radiografiaResult = document.getElementById('radiografia-result');
        
        // Manejar la sección de radiografía
        if (radiografiaCheckbox) {
            radiografiaCheckbox.addEventListener('change', () => {
                radiografiaResult.style.display = radiografiaCheckbox.checked ? 'block' : 'none';
                this.updateSelectedData();
            });
        }
        
        // Manejar selección de todos los elementos
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateSelectedData();
                
                // Habilitar botón de análisis si hay algo seleccionado
                const selectedCount = this.getSelectedDataCount();
                analyzeBtn.disabled = selectedCount === 0;
                
                if (selectedCount > 0) {
                    analyzeBtn.innerHTML = `🔬 Analizar Datos con Sistema Experto Prolog`;
                } else {
                    analyzeBtn.innerHTML = '🔬 Analizar con Sistema Experto Prolog';
                }
            });
        });
        
        // Manejar radio buttons de radiografía
        const radiografiaRadios = document.querySelectorAll('input[name="radiografia"]');
        radiografiaRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                this.updateSelectedData();
            });
        });
        
        // Botón de análisis
        analyzeBtn.addEventListener('click', () => {
            this.processAllMedicalData();
        });
        
        // Botón de volver al chat
        backBtn.addEventListener('click', () => {
            document.getElementById('interactive-container').remove();
            document.getElementById('chat-container').style.display = 'flex';
            
            // Reiniciar el estado del chat para evitar confusiones
            this.currentStep = this.steps.length; // Establecer en un estado final válido
            
            this.addDoctorMessage("Has vuelto al modo chat desde el sistema interactivo.");
            setTimeout(() => {
                this.addDoctorMessage("¿Qué te gustaría hacer ahora?", [
                    { text: "Realizar nueva consulta", value: "restart" },
                    { text: "Volver al sistema interactivo", value: "interactive" },
                    { text: "Información del sistema", value: "info" },
                    { text: "Salir", value: "exit" }
                ]);
            }, 1500);
        });
    }
    
    getSelectedDataCount() {
        const symptoms = document.querySelectorAll('.symptoms-grid input[type="checkbox"]:checked').length;
        const risks = document.querySelectorAll('.risk-factors-grid input[type="checkbox"]:checked').length;
        const history = document.querySelectorAll('.medical-history-grid input[type="checkbox"]:checked').length;
        const exams = document.getElementById('radiografia-checkbox')?.checked ? 1 : 0;
        return symptoms + risks + history + exams;
    }
    
    updateSelectedData() {
        // Actualizar síntomas
        const selectedSymptoms = document.querySelectorAll('.symptoms-grid input[type="checkbox"]:checked');
        const symptomsList = document.getElementById('symptoms-list');
        
        if (selectedSymptoms.length === 0) {
            symptomsList.innerHTML = '<p class="no-symptoms">Ningún síntoma seleccionado</p>';
        } else {
            const symptomsHtml = Array.from(selectedSymptoms).map(checkbox => {
                const label = checkbox.parentElement.textContent.trim();
                return `<span class="selected-symptom">${label}</span>`;
            }).join('');
            symptomsList.innerHTML = symptomsHtml;
        }
        
        // Actualizar factores de riesgo
        const selectedRisks = document.querySelectorAll('.risk-factors-grid input[type="checkbox"]:checked');
        const risksList = document.getElementById('risks-list');
        
        if (selectedRisks.length === 0) {
            risksList.innerHTML = '<p class="no-data">Ningún factor de riesgo seleccionado</p>';
        } else {
            const risksHtml = Array.from(selectedRisks).map(checkbox => {
                const label = checkbox.parentElement.textContent.trim();
                return `<span class="selected-risk">${label}</span>`;
            }).join('');
            risksList.innerHTML = risksHtml;
        }
        
        // Actualizar historial médico
        const selectedHistory = document.querySelectorAll('.medical-history-grid input[type="checkbox"]:checked');
        const historyList = document.getElementById('history-list');
        
        if (selectedHistory.length === 0) {
            historyList.innerHTML = '<p class="no-data">Ningún antecedente seleccionado</p>';
        } else {
            const historyHtml = Array.from(selectedHistory).map(checkbox => {
                const label = checkbox.parentElement.textContent.trim();
                return `<span class="selected-history">${label}</span>`;
            }).join('');
            historyList.innerHTML = historyHtml;
        }
        
        // Actualizar exámenes
        const examsList = document.getElementById('exams-list');
        const radiografiaChecked = document.getElementById('radiografia-checkbox')?.checked;
        const radiografiaResult = document.querySelector('input[name="radiografia"]:checked')?.value;
        
        if (!radiografiaChecked) {
            examsList.innerHTML = '<p class="no-data">Ningún examen realizado</p>';
        } else {
            examsList.innerHTML = `<span class="selected-exam">Radiografía: ${radiografiaResult || 'pendiente resultado'}</span>`;
        }
    }
    
    processAllMedicalData() {
        // Recopilar todos los datos
        const selectedSymptoms = Array.from(document.querySelectorAll('.symptoms-grid input[type="checkbox"]:checked')).map(cb => cb.value);
        const selectedRisks = Array.from(document.querySelectorAll('.risk-factors-grid input[type="checkbox"]:checked')).map(cb => cb.value);
        const selectedHistory = Array.from(document.querySelectorAll('.medical-history-grid input[type="checkbox"]:checked')).map(cb => cb.value);
        
        // Obtener datos de exámenes
        const radiografiaChecked = document.getElementById('radiografia-checkbox')?.checked;
        const radiografiaResult = document.querySelector('input[name="radiografia"]:checked')?.value;
        
        // Crear descripción textual completa
        const symptomsText = Array.from(document.querySelectorAll('.symptoms-grid input[type="checkbox"]:checked')).map(checkbox => 
            checkbox.parentElement.textContent.trim()
        ).join(', ');
        
        const risksText = Array.from(document.querySelectorAll('.risk-factors-grid input[type="checkbox"]:checked')).map(checkbox => 
            checkbox.parentElement.textContent.trim()
        ).join(', ');
        
        const historyText = Array.from(document.querySelectorAll('.medical-history-grid input[type="checkbox"]:checked')).map(checkbox => 
            checkbox.parentElement.textContent.trim()
        ).join(', ');
        
                this.userInfo.symptomsDescription = symptomsText;
                // ...existing code...
        this.userInfo.riskFactors = risksText || 'Ninguno';
        this.userInfo.medicalHistory = historyText || 'Ninguno';
        this.userInfo.radiografia = radiografiaChecked ? radiografiaResult : 'No realizada';
        
        // Determinar grupo de edad para Prolog
        const age = parseInt(this.userInfo.age);
        let ageGroup;
        if (age < 18) {
            ageGroup = 'menor_18';
        } else if (age > 65) {
            ageGroup = 'mayor_65';
        } else {
            ageGroup = 'adulto';
        }
        
        // Mostrar loading
        const analyzeBtn = document.getElementById('analyze-symptoms');
        analyzeBtn.innerHTML = '🔄 Analizando con Sistema Experto Prolog...';
        analyzeBtn.disabled = true;
        
        // Procesar con el sistema experto
        setTimeout(() => {
            document.getElementById('interactive-container').remove();
            document.getElementById('chat-container').style.display = 'flex';
            
            this.addDoctorMessage("¡Excelente! He recibido todos tus datos del sistema interactivo completo.");
            setTimeout(() => {
                this.addDoctorMessage(`📋 **Datos recopilados:**\n🔹 Síntomas: ${symptomsText || 'Ninguno'}\n🔹 Factores de riesgo: ${risksText || 'Ninguno'}\n🔹 Historial médico: ${historyText || 'Ninguno'}\n🔹 Radiografía: ${this.userInfo.radiografia}`);
                setTimeout(() => {
                    this.addDoctorMessage("🔬 Enviando datos completos al Sistema Experto Prolog para análisis avanzado...");
                    setTimeout(() => {
                        console.log('🔍 ANTES DE LLAMAR ANÁLISIS:');
                        console.log('selectedSymptoms:', selectedSymptoms);
                        console.log('selectedRisks:', selectedRisks);
                        console.log('selectedHistory:', selectedHistory);
                        this.performCompleteAnalysis(selectedSymptoms, selectedRisks, selectedHistory, radiografiaResult, ageGroup);
                    }, 2000);
                }, 1500);
            }, 1000);
        }, 1500);
    }
    
    processInteractiveSymptoms() {
        const selectedCheckboxes = document.querySelectorAll('#interactive-container input[type="checkbox"]:checked');
        const selectedSymptoms = Array.from(selectedCheckboxes).map(checkbox => checkbox.value);
        
        // Crear descripción textual para el registro
        const symptomsText = Array.from(selectedCheckboxes).map(checkbox => 
            checkbox.parentElement.textContent.trim()
        ).join(', ');
        
        this.userInfo.symptomsDescription = symptomsText;
        
        // Mostrar loading
        const analyzeBtn = document.getElementById('analyze-symptoms');
        analyzeBtn.innerHTML = '🔄 Analizando con Sistema Experto...';
        analyzeBtn.disabled = true;
        
        // Procesar con el sistema experto
        setTimeout(() => {
            document.getElementById('interactive-container').remove();
            document.getElementById('chat-container').style.display = 'flex';
            
            this.addDoctorMessage("¡Perfecto! He recibido tu selección de síntomas del sistema interactivo.");
            setTimeout(() => {
                this.addDoctorMessage(`� **Síntomas seleccionados:** ${symptomsText}`);
                setTimeout(() => {
                    this.addDoctorMessage("🔬 Enviando datos al Sistema Experto Médico para análisis...");
                    setTimeout(() => {
                        this.performIntelligentDiagnosis(selectedSymptoms);
                    }, 2000);
                }, 1500);
            }, 1000);
        }, 1500);
    }
    
    async performIntelligentDiagnosis(symptoms = null) {
        this.updateProgress(95);
        
        // Si no se pasan síntomas, extraerlos del texto
        const finalSymptoms = symptoms || this.extractSymptomsFromText(this.userInfo.symptomsDescription);
        
        console.log('Intentando conectar con Prolog...', finalSymptoms);
        
        try {
            const response = await fetch('http://localhost:8081/diagnostico', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    sintomas: finalSymptoms,
                    paciente: {
                        nombre: this.userInfo.name,
                        apellido: this.userInfo.lastname,
                        edad: this.userInfo.age,
                        duracion: this.userInfo.duration,
                        descripcion: this.userInfo.symptomsDescription
                    }
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ CONEXIÓN EXITOSA CON PROLOG:', data);
                this.addDoctorMessage("🎉 ¡Conectado exitosamente con el Sistema Experto Prolog!");
                this.showIntelligentDiagnosisResult(data.diagnostico, finalSymptoms);
            } else {
                throw new Error('Respuesta no válida del servidor');
            }
        } catch (error) {
            console.log('❌ Error de conexión, usando análisis local:', error);
            this.addDoctorMessage("⚠️ Usando análisis local (mismo algoritmo que Prolog)");
            // Si no hay conexión con Prolog, usamos análisis local
            const localDiagnosis = this.performLocalDiagnosis(finalSymptoms);
            this.showIntelligentDiagnosisResult(localDiagnosis, finalSymptoms);
        }
    }
    
    extractSymptomsFromText(text) {
        const lowerText = text.toLowerCase();
        const detectedSymptoms = [];
        
        // Diccionario de síntomas basado en el sistema Prolog
        const symptomDictionary = {
            // Síntomas de fiebre
            'fiebre': ['fiebre', 'temperatura', 'calentura', 'febril'],
            'fiebre_alta': ['fiebre alta', 'mucha fiebre', 'temperatura alta', 'más de 38', 'mas de 38', '38.5', '39', '40'],
            
            // Síntomas de tos
            'tos': ['tos', 'tosiendo', 'toser'],
            'tos_seca': ['tos seca', 'tos sin flema', 'tos irritativa'],
            'tos_persistente': ['tos persistente', 'tos constante', 'tos que no para', 'tos de varios días'],
            'tos_con_flema': ['tos con flema', 'tos productiva', 'expectoración', 'esputo'],
            'expectoracion': ['expectoración', 'flema', 'esputo', 'mucosidad'],
            
            // Síntomas respiratorios
            'dificultad_respiratoria': ['dificultad para respirar', 'falta de aire', 'disnea', 'ahogo', 'no puedo respirar'],
            'dificultad_respiratoria_severa': ['muy difícil respirar', 'no puedo respirar bien', 'ahogo mucho'],
            'sibilancias': ['silbidos', 'silbido al respirar', 'pito en el pecho'],
            
            // Síntomas de dolor
            'dolor_pecho': ['dolor en el pecho', 'dolor pectoral', 'duele el pecho'],
            'dolor_pecho_intenso': ['dolor intenso en el pecho', 'dolor fuerte pecho'],
            'opresion_pecho': ['opresión en el pecho', 'presión en el pecho', 'peso en el pecho'],
            'dolor_garganta': ['dolor de garganta', 'garganta irritada', 'ardor en garganta'],
            'dolor_muscular': ['dolor muscular', 'dolores musculares', 'duelen los músculos'],
            'dolor_cabeza': ['dolor de cabeza', 'cefalea', 'jaqueca'],
            
            // Síntomas nasales
            'congestion_nasal': ['congestión nasal', 'nariz tapada', 'mucosidad nasal'],
            'estornudos': ['estornudos', 'estornudar'],
            
            // Síntomas generales
            'fatiga': ['cansancio', 'fatiga', 'agotamiento', 'debilidad', 'sin energía'],
            'escalofrios': ['escalofríos', 'frío', 'temblores'],
            
            // Síntomas específicos COVID-19
            'perdida_olfato': ['pérdida de olfato', 'no huelo', 'anosmia'],
            'perdida_gusto': ['pérdida de gusto', 'no siento sabor', 'ageusia'],
            
            // Síntomas de gravedad
            'confusion_mental': ['confusión', 'desorientado', 'mareo mental']
        };
        
        // Buscar síntomas en el texto
        for (const [symptom, keywords] of Object.entries(symptomDictionary)) {
            for (const keyword of keywords) {
                if (lowerText.includes(keyword)) {
                    detectedSymptoms.push(symptom);
                    break;
                }
            }
        }
        
        return detectedSymptoms;
    }
    
    performLocalDiagnosis(symptoms) {
        // Lógica de diagnóstico basada en las reglas del sistema Prolog
        
        // Resfriado común
        if (symptoms.includes('congestion_nasal') && 
            symptoms.includes('estornudos') && 
            symptoms.includes('dolor_garganta') && 
            !symptoms.includes('fiebre_alta') && 
            !symptoms.includes('dificultad_respiratoria')) {
            return 'resfriado_comun';
        }
        
        // Gripe
        if (symptoms.includes('fiebre_alta') && 
            symptoms.includes('dolor_muscular') && 
            symptoms.includes('fatiga') && 
            symptoms.includes('dolor_cabeza') && 
            (symptoms.includes('tos') || symptoms.includes('dolor_garganta'))) {
            return 'gripe';
        }
        
        // Bronquitis
        if (symptoms.includes('tos_persistente') && 
            symptoms.includes('expectoracion') && 
            symptoms.includes('fatiga') && 
            !symptoms.includes('fiebre_alta')) {
            return 'bronquitis';
        }
        
        // Neumonía
        if (symptoms.includes('fiebre_alta') && 
            symptoms.includes('dificultad_respiratoria') && 
            symptoms.includes('dolor_pecho') && 
            symptoms.includes('tos_con_flema')) {
            return 'neumonia';
        }
        
        // Asma
        if (symptoms.includes('dificultad_respiratoria') && 
            symptoms.includes('sibilancias') && 
            symptoms.includes('opresion_pecho')) {
            return 'asma';
        }
        
        // COVID-19
        if (symptoms.includes('fiebre') && 
            symptoms.includes('tos_seca') && 
            (symptoms.includes('perdida_olfato') || symptoms.includes('perdida_gusto')) && 
            (symptoms.includes('dificultad_respiratoria') || symptoms.includes('fatiga'))) {
            return 'covid19';
        }
        
        // Si hay síntomas pero no coinciden con ningún patrón específico
        if (symptoms.length > 0) {
            return 'sintomas_respiratorios_inespecificos';
        }
        
        return 'sin_diagnostico';
    }
    
    showIntelligentDiagnosisResult(diagnosis, symptoms) {
        this.updateProgress(100);
        
        setTimeout(() => {
            this.addDoctorMessage(`**🔬 Análisis completado por el Sistema Experto Médico**`);
            setTimeout(() => {
                this.addDoctorMessage(`**📋 Información del Paciente:**\n👤 ${this.userInfo.name} ${this.userInfo.lastname}\n🎂 ${this.userInfo.age} años\n⏰ Síntomas desde: ${this.userInfo.duration}`);
                setTimeout(() => {
                    this.addDoctorMessage(`**🔍 Síntomas detectados por IA:**\n${symptoms.length > 0 ? symptoms.map(s => `• ${s.replace(/_/g, ' ')}`).join('\n') : '• No se detectaron síntomas específicos'}`);
                    setTimeout(() => {
                        const diagnosisInfo = this.getDiagnosisInfo(diagnosis);
                        this.addDoctorMessage(`**📋 Diagnóstico:** ${diagnosisInfo.name}`);
                        setTimeout(() => {
                            this.addDoctorMessage(`**⚕️ Tratamiento recomendado:**\n${diagnosisInfo.treatment}`);
                            setTimeout(() => {
                                this.addDoctorMessage(`**🏥 Nivel de urgencia:** ${diagnosisInfo.urgency}`);
                                setTimeout(() => {
                                    this.addDoctorMessage(`**👨‍⚕️ Especialista recomendado:** ${diagnosisInfo.specialist}`);
                                    setTimeout(() => {
                                        this.addDoctorMessage(`**⏳ Duración estimada:** ${diagnosisInfo.duration}`);
                                        setTimeout(() => {
                                            this.addDoctorMessage("⚠️ **IMPORTANTE**: Este diagnóstico es generado por un sistema experto basado en IA y debe ser confirmado por un médico profesional. No sustituye la consulta médica presencial.");
                                            setTimeout(() => {
                                                this.addDoctorMessage("¿Te gustaría realizar otra consulta o necesitas más información?", [
                                                    { text: "Nueva consulta", value: "restart" },
                                                    { text: "Información adicional", value: "info" },
                                                    { text: "Salir", value: "exit" }
                                                ]);
                                            }, 2000);
                                        }, 1500);
                                    }, 1500);
                                }, 1500);
                            }, 1500);
                        }, 1500);
                    }, 1500);
                }, 1500);
            }, 1500);
        }, 1000);
    }
    
    getDiagnosisInfo(diagnosis) {
        const diagnosisData = {
            'resfriado_comun': {
                name: 'Resfriado Común',
                treatment: '• Reposo y hidratación adecuada\n• Analgésicos si es necesario\n• Remedios caseros (miel, té caliente)\n• Evitar cambios bruscos de temperatura',
                urgency: 'BAJA - Monitoreo en casa',
                specialist: 'Médico General',
                duration: '7-10 días'
            },
            'gripe': {
                name: 'Gripe (Influenza)',
                treatment: '• Reposo absoluto\n• Hidratación abundante\n• Antivirales si se inicia temprano\n• AISLAMIENTO requerido\n• Paracetamol para fiebre',
                urgency: 'MODERADA - Consultar en 24 horas',
                specialist: 'Médico General',
                duration: '7-14 días'
            },
            'bronquitis': {
                name: 'Bronquitis',
                treatment: '• Expectorantes para la tos\n• Hidratación abundante\n• Evitar irritantes (humo, polvo)\n• Antibióticos si hay infección bacteriana',
                urgency: 'MODERADA - Consultar médico',
                specialist: 'Médico General',
                duration: '2-3 semanas'
            },
            'neumonia': {
                name: 'Neumonía',
                treatment: '• Antibióticos OBLIGATORIOS\n• Reposo absoluto\n• Hidratación\n• HOSPITALIZACIÓN puede ser necesaria\n• Seguimiento médico estrecho',
                urgency: 'ALTA - Atención médica inmediata',
                specialist: 'Neumólogo',
                duration: '2-4 semanas'
            },
            'asma': {
                name: 'Asma',
                treatment: '• Broncodilatadores inmediatos\n• Evitar desencadenantes (alérgenos)\n• Corticoides si es severo\n• Plan de acción personalizado',
                urgency: 'MODERADA a ALTA según severidad',
                specialist: 'Neumólogo',
                duration: 'Crónica - requiere manejo continuo'
            },
            'covid19': {
                name: 'COVID-19 (Sospecha)',
                treatment: '• AISLAMIENTO OBLIGATORIO 10-14 días\n• Monitoreo constante de síntomas\n• Soporte sintomático\n• Contactar autoridades sanitarias',
                urgency: 'ALTA - Protocolo COVID',
                specialist: 'Infectólogo',
                duration: '2-6 semanas'
            },
            'sintomas_respiratorios_inespecificos': {
                name: 'Síntomas Respiratorios Inespecíficos',
                treatment: '• Observación y monitoreo\n• Medidas sintomáticas\n• Consulta médica si empeora',
                urgency: 'BAJA a MODERADA',
                specialist: 'Médico General',
                duration: 'Variable'
            },
            'sin_diagnostico': {
                name: 'Sin Diagnóstico Específico',
                treatment: '• Consulta médica presencial necesaria\n• Evaluación clínica completa\n• Posibles estudios adicionales',
                urgency: 'MODERADA - Consultar médico',
                specialist: 'Médico General',
                duration: 'No determinada'
            }
        };
        
        return diagnosisData[diagnosis] || diagnosisData['sin_diagnostico'];
    }
    
    handleAdditionalInfo(input) {
        if (input === "restart") {
            this.restartDiagnosis();
        } else if (input === "info") {
            this.showAdditionalInfo();
        } else if (input === "interactive") {
            this.returnToInteractiveMode();
        } else if (input === "exit") {
            this.addDoctorMessage("Gracias por usar VitaScan - Sistema Experto Médico. ¡Que tengas una pronta recuperación y cuídate mucho! 👋💙");
            setTimeout(() => {
                this.addDoctorMessage("Recuerda: Ante cualquier emergencia médica, contacta inmediatamente con los servicios de emergencia o acude al hospital más cercano.");
            }, 2000);
        } else {
            // Si el usuario escribe algo que no es una opción válida, mostrar opciones nuevamente
            this.addDoctorMessage("No entendí tu respuesta. Por favor, selecciona una de las opciones disponibles:", [
                { text: "Realizar nueva consulta", value: "restart" },
                { text: "Volver al sistema interactivo", value: "interactive" },
                { text: "Información del sistema", value: "info" },
                { text: "Salir", value: "exit" }
            ]);
        }
    }
    
    showAdditionalInfo() {
        setTimeout(() => {
            this.addDoctorMessage("**📚 Información Adicional del Sistema Experto:**");
            setTimeout(() => {
                this.addDoctorMessage("🔬 **Tecnología**: Sistema híbrido de IA + Prolog con encadenamiento hacia adelante y atrás");
                setTimeout(() => {
                    this.addDoctorMessage("⚕️ **Especialización**: Enfermedades respiratorias con base en conocimiento médico validado");
                    setTimeout(() => {
                        this.addDoctorMessage("🎯 **Precisión**: Alta precisión en detección de patrones sintomáticos específicos");
                        setTimeout(() => {
                            this.addDoctorMessage("⚠️ **Limitaciones**: No sustituye evaluación médica presencial ni estudios complementarios");
                            setTimeout(() => {
                                this.addDoctorMessage("¿Necesitas algo más?", [
                                    { text: "Nueva consulta", value: "restart" },
                                    { text: "Sistema interactivo", value: "interactive" },
                                    { text: "Salir", value: "exit" }
                                ]);
                            }, 2000);
                        }, 1500);
                    }, 1500);
                }, 1500);
            }, 1500);
        }, 1000);
    }
    
    restartDiagnosis() {
        this.currentStep = 0;
        this.userInfo = {};
        this.symptoms = [];
        this.messagesContainer.innerHTML = '';
        this.updateProgress(0);
        this.startConversation();
    }
    
    returnToInteractiveMode() {
        this.addDoctorMessage("Perfecto, volviendo al sistema interactivo completo...");
        setTimeout(() => {
            this.addDoctorMessage("Te permitirá seleccionar síntomas, factores de riesgo, historial médico y exámenes de forma visual.");
            setTimeout(() => {
                // Ocultar el chat y mostrar la interfaz interactiva
                const chatContainer = document.getElementById('chat-container');
                if (chatContainer) {
                    chatContainer.style.display = 'none';
                }
                this.showInteractiveSymptomSelector();
            }, 1500);
        }, 1000);
    }
    
    showTyping() {
        this.typingIndicator.style.display = 'flex';
        this.scrollToBottom();
    }
    
    hideTyping() {
        this.typingIndicator.style.display = 'none';
    }
    
    updateProgress(percentage) {
        this.progressFill.style.width = percentage + '%';
    }
    
    scrollToBottom() {
        setTimeout(() => {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }, 100);
    }
    
    async performCompleteAnalysis(symptoms, riskFactors, medicalHistory, radiografiaResult, ageGroup) {
        this.updateProgress(95);
        
        console.log('Análisis completo con Prolog:', { symptoms, riskFactors, medicalHistory, radiografiaResult, ageGroup });
        
        try {
            const response = await fetch('http://localhost:8081/diagnostico', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    sintomas: symptoms,
                    factores_riesgo: riskFactors,
                    historial_medico: medicalHistory,
                    resultado_radiografia: radiografiaResult,
                    edad_grupo: ageGroup,
                    paciente: {
                        nombre: this.userInfo.name,
                        apellido: this.userInfo.lastname,
                        edad: this.userInfo.age,
                        duracion: this.userInfo.duration,
                        descripcion: this.userInfo.symptomsDescription
                    }
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                console.log('✅ ANÁLISIS COMPLETO CON PROLOG:', data);
                this.addDoctorMessage("🎉 ¡Conectado exitosamente con el Sistema Experto Prolog!");
                this.showCompleteAnalysisResult(data.diagnostico, symptoms, riskFactors, medicalHistory, radiografiaResult);
            } else {
                throw new Error('Respuesta no válida del servidor');
            }
        } catch (error) {
            console.log('❌ Error de conexión, usando análisis local:', error);
            this.addDoctorMessage("⚠️ Usando análisis local (mismo algoritmo que Prolog)");
            const localDiagnosis = this.performCompleteLocalAnalysis(symptoms, riskFactors, medicalHistory, radiografiaResult, ageGroup);
            this.showCompleteAnalysisResult(localDiagnosis, symptoms, riskFactors, medicalHistory, radiografiaResult);
        }
    }
    
    performCompleteLocalAnalysis(symptoms, riskFactors, medicalHistory, radiografiaResult, ageGroup) {
        // Lógica completa basada en todas las reglas del Prolog
        
        console.log('🔍 DEBUGGING - Datos recibidos:');
        console.log('Symptoms:', symptoms);
        console.log('Risk Factors:', riskFactors);
        console.log('Medical History:', medicalHistory);
        console.log('Radiografia:', radiografiaResult);
        
        const hasBronchitis = symptoms.includes('tos_persistente') && 
                             symptoms.includes('expectoracion') && 
                             symptoms.includes('fatiga') && 
                             !symptoms.includes('fiebre_alta');
        
        const hasPneumonia = symptoms.includes('fiebre_alta') && 
                            symptoms.includes('dificultad_respiratoria') && 
                            symptoms.includes('dolor_pecho') && 
                            (symptoms.includes('tos_con_flema') || 
                             radiografiaResult === 'anormal' || 
                             symptoms.includes('escalofrios'));
        
        const hasAsthma = symptoms.includes('dificultad_respiratoria') && 
                         symptoms.includes('sibilancias') && 
                         symptoms.includes('opresion_pecho') && 
                         (riskFactors.includes('alergias') || medicalHistory.includes('asma_familiar'));
        
        console.log('🔍 DEBUGGING - Evaluaciones:');
        console.log('Has Asthma symptoms:', symptoms.includes('dificultad_respiratoria') && symptoms.includes('sibilancias') && symptoms.includes('opresion_pecho'));
        console.log('Has Risk Factors:', riskFactors.includes('alergias'));
        console.log('Has Medical History:', medicalHistory.includes('asma_familiar'));
        console.log('Final hasAsthma:', hasAsthma);
        
        // Reglas de diagnóstico
        if (symptoms.includes('congestion_nasal') && 
            symptoms.includes('estornudos') && 
            symptoms.includes('dolor_garganta') && 
            !symptoms.includes('fiebre_alta') && 
            !symptoms.includes('dificultad_respiratoria')) {
            return 'resfriado_comun';
        }
        
        if (symptoms.includes('fiebre_alta') && 
            symptoms.includes('dolor_muscular') && 
            symptoms.includes('fatiga') && 
            symptoms.includes('dolor_cabeza') && 
            (symptoms.includes('tos') || symptoms.includes('dolor_garganta'))) {
            return 'gripe';
        }
        
        if (hasBronchitis) {
            return 'bronquitis';
        }
        
        if (hasPneumonia) {
            return 'neumonia';
        }
        
        if (hasAsthma) {
            return 'asma';
        }
        
        if (symptoms.includes('fiebre') && 
            symptoms.includes('tos_seca') && 
            (symptoms.includes('perdida_olfato') || symptoms.includes('perdida_gusto')) && 
            (symptoms.includes('dificultad_respiratoria') || symptoms.includes('fatiga'))) {
            return 'covid19';
        }
        
        if (symptoms.length > 0) {
            return 'sintomas_respiratorios_inespecificos';
        }
        
        return 'sin_diagnostico';
    }
    
    showCompleteAnalysisResult(diagnosis, symptoms, riskFactors, medicalHistory, radiografiaResult) {
        this.updateProgress(100);
        
        // Detectar síntomas críticos para urgencia alta
        const criticalSymptoms = [
            'dificultad_respiratoria_severa',
            'dolor_pecho_intenso',
            'confusion_mental'
        ];
        const hasCritical = symptoms.some(s => criticalSymptoms.includes(s));

        setTimeout(() => {
            this.addDoctorMessage(`**🔬 Análisis completo por el Sistema Experto Médico Prolog**`);
            setTimeout(() => {
                this.addDoctorMessage(`**📋 Información completa del Paciente:**\n👤 ${this.userInfo.name} ${this.userInfo.lastname}\n🎂 ${this.userInfo.age} años\n⏰ Síntomas desde: ${this.userInfo.duration}\n🔬 Radiografía: ${radiografiaResult || 'No realizada'}`);
                setTimeout(() => {
                    this.addDoctorMessage(`**🔍 Síntomas detectados:**\n${symptoms.length > 0 ? symptoms.map(s => `• ${s.replace(/_/g, ' ')}`).join('\n') : '• No se detectaron síntomas específicos'}`);
                    setTimeout(() => {
                        this.addDoctorMessage(`**⚠️ Factores de riesgo identificados:**\n${riskFactors.length > 0 ? riskFactors.map(r => `• ${r.replace(/_/g, ' ')}`).join('\n') : '• No se identificaron factores de riesgo'}`);
                        setTimeout(() => {
                            this.addDoctorMessage(`**🏥 Historial médico relevante:**\n${medicalHistory.length > 0 ? medicalHistory.map(h => `• ${h.replace(/_/g, ' ')}`).join('\n') : '• No se reportó historial médico relevante'}`);
                            setTimeout(() => {
                                const diagnosisInfo = this.getCompleteDiagnosisInfo(diagnosis);
                                this.addDoctorMessage(`**📋 Diagnóstico:** ${diagnosisInfo.name}`);
                                setTimeout(() => {
                                    this.addDoctorMessage(`**⚕️ Tratamiento recomendado:**\n${diagnosisInfo.treatment}`);
                                    setTimeout(() => {
                                        // Si hay síntomas críticos, mostrar urgencia ALTA
                                        if (hasCritical) {
                                            this.addDoctorMessage(`**🏥 Nivel de urgencia:** ALTA - Atención médica inmediata (por síntomas críticos)`);
                                        } else {
                                            this.addDoctorMessage(`**🏥 Nivel de urgencia:** ${diagnosisInfo.urgency}`);
                                        }
                                        setTimeout(() => {
                                            this.addDoctorMessage(`**👨‍⚕️ Especialista recomendado:** ${diagnosisInfo.specialist}`);
                                            setTimeout(() => {
                                                this.addDoctorMessage(`**⏳ Duración estimada:** ${diagnosisInfo.duration}`);
                                                setTimeout(() => {
                                                    if (diagnosisInfo.medications) {
                                                        this.addDoctorMessage(`**💊 Medicamentos sugeridos:** ${diagnosisInfo.medications}`);
                                                    }
                                                    setTimeout(() => {
                                                        this.addDoctorMessage("⚠️ **IMPORTANTE**: Este diagnóstico es generado por un sistema experto basado en Prolog e IA y debe ser confirmado por un médico profesional. No sustituye la consulta médica presencial.");
                                                        setTimeout(() => {
                                                            this.addDoctorMessage("¿Te gustaría realizar otra consulta o necesitas más información?", [
                                                                { text: "Nueva consulta", value: "restart" },
                                                                { text: "Información técnica", value: "info" },
                                                                { text: "Salir", value: "exit" }
                                                            ]);
                                                        }, 2000);
                                                    }, 1500);
                                                }, 1500);
                                            }, 1500);
                                        }, 1500);
                                    }, 1500);
                                }, 1500);
                            }, 1500);
                        }, 1500);
                    }, 1500);
                }, 1500);
            }, 1500);
        }, 1000);
    }
    
    getCompleteDiagnosisInfo(diagnosis) {
        const diagnosisData = {
            'resfriado_comun': {
                name: 'Resfriado Común',
                treatment: '• Reposo y hidratación adecuada\n• Analgésicos si es necesario\n• Remedios caseros (miel, té caliente)\n• Evitar cambios bruscos de temperatura',
                urgency: 'BAJA - Monitoreo en casa',
                specialist: 'Médico General',
                duration: '7-10 días',
                medications: 'Ibuprofeno (antiinflamatorio) si hay dolor'
            },
            'gripe': {
                name: 'Gripe (Influenza)',
                treatment: '• Reposo absoluto\n• Hidratación abundante\n• Antivirales si se inicia temprano\n• AISLAMIENTO requerido\n• Paracetamol para fiebre',
                urgency: 'MODERADA - Consultar en 24 horas',
                specialist: 'Médico General',
                duration: '7-14 días',
                medications: 'Oseltamivir (antiviral) si se detecta temprano'
            },
            'bronquitis': {
                name: 'Bronquitis',
                treatment: '• Expectorantes para la tos\n• Hidratación abundante\n• Evitar irritantes (humo, polvo)\n• Antibióticos si hay infección bacteriana',
                urgency: 'MODERADA - Consultar médico',
                specialist: 'Médico General',
                duration: '2-3 semanas',
                medications: 'Amoxicilina (antibiótico) si hay fiebre alta'
            },
            'neumonia': {
                name: 'Neumonía',
                treatment: '• Antibióticos OBLIGATORIOS\n• Reposo absoluto\n• Hidratación\n• HOSPITALIZACIÓN puede ser necesaria\n• Seguimiento médico estrecho',
                urgency: 'ALTA - Atención médica inmediata',
                specialist: 'Neumólogo',
                duration: '2-4 semanas',
                medications: 'Amoxicilina (antibiótico) y posibles corticoides'
            },
            'asma': {
                name: 'Asma',
                treatment: '• Broncodilatadores inmediatos\n• Evitar desencadenantes (alérgenos)\n• Corticoides si es severo\n• Plan de acción personalizado',
                urgency: 'MODERADA a ALTA según severidad',
                specialist: 'Neumólogo',
                duration: 'Crónica - requiere manejo continuo',
                medications: 'Salbutamol (broncodilatador) y Prednisona (corticoide) si es necesario'
            },
            'covid19': {
                name: 'COVID-19 (Sospecha)',
                treatment: '• AISLAMIENTO OBLIGATORIO 10-14 días\n• Monitoreo constante de síntomas\n• Soporte sintomático\n• Contactar autoridades sanitarias',
                urgency: 'ALTA - Protocolo COVID',
                specialist: 'Infectólogo',
                duration: '2-6 semanas',
                medications: 'Manejo sintomático - no hay antiviral específico'
            },
            'sintomas_respiratorios_inespecificos': {
                name: 'Síntomas Respiratorios Inespecíficos',
                treatment: '• Observación y monitoreo\n• Medidas sintomáticas\n• Consulta médica si empeora',
                urgency: 'BAJA a MODERADA',
                specialist: 'Médico General',
                duration: 'Variable'
            },
            'sin_diagnostico': {
                name: 'Sin Diagnóstico Específico',
                treatment: '• Consulta médica presencial necesaria\n• Evaluación clínica completa\n• Posibles estudios adicionales',
                urgency: 'BAJA - Monitoreo en casa',
                specialist: 'Médico General',
                duration: 'No determinada'
            }
        };
        
        return diagnosisData[diagnosis] || diagnosisData['sin_diagnostico'];
    }
}

// Inicializar el chat cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    new DiagnosticChat();
});

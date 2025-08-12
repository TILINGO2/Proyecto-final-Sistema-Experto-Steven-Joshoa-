
% ------------------------------------------------------------------------
% SISTEMA EXPERTO MEDICO PARA DIAGNOSTICO DE ENFERMEDADES RESPIRATORIAS
% Trabajo Final - Programacion Logica
% Encadenamiento hacia adelante y hacia atras
% Autores: Steven Alexandre Mero Castro, Joshoa Mateo Castañeda Real
% ------------------------------------------------------------------------

% ===================== BLOQUE SERVIDOR HTTP =============================
:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_json)).

% Handler para la ruta /diagnostico
:- http_handler(root(diagnostico), diagnostico_api, []).

% API: recibe sintomas en JSON y responde diagnostico en JSON
diagnostico_api(Request) :-
    % Headers CORS para permitir conexión desde navegador
    format('Access-Control-Allow-Origin: *~n'),
    format('Access-Control-Allow-Methods: GET, POST, OPTIONS~n'),
    format('Access-Control-Allow-Headers: Content-Type~n'),
    
    http_read_json_dict(Request, DictIn),
    limpiar_base_datos,
    ( _{sintomas: Sintomas} :< DictIn -> true ; Sintomas = [] ),
    ( _{factores_riesgo: FactoresRiesgo} :< DictIn -> true ; FactoresRiesgo = [] ),
    ( _{historial_medico: HistorialMedico} :< DictIn -> true ; HistorialMedico = [] ),
    forall(member(S, Sintomas), (atom_string(Atom, S) -> assertz(sintoma(Atom)) ; assertz(sintoma(S)))),
    forall(member(F, FactoresRiesgo), (atom_string(AtomF, F) -> assertz(factor_riesgo(AtomF)) ; assertz(factor_riesgo(F)))),
    forall(member(H, HistorialMedico), (atom_string(AtomH, H) -> assertz(historial_medico(AtomH)) ; assertz(historial_medico(H)))),
    (diagnostico(Diag) -> true ; Diag = "sin_diagnostico"),
    reply_json_dict(_{diagnostico:Diag}).

% Inicializacion automatica del servidor en el puerto 8080
:- initialization(server).
server :- http_server(http_dispatch, [port(8080)]).

% ===================== BASE DE CONOCIMIENTOS (HECHOS) ===================
:- dynamic(sintoma/1).            % Sintomas reportados por el paciente
:- dynamic(factor_riesgo/1).      % Factores de riesgo presentes
:- dynamic(resultado_examen/2).   % Resultados de examenes medicos
:- dynamic(edad_paciente/1).      % Edad del paciente (menor_18/adulto/mayor_65)
:- dynamic(historial_medico/1).   % Antecedentes medicos relevantes

medicamento(salbutamol, broncodilatador).
medicamento(amoxicilina, antibiotico).
medicamento(ibuprofeno, antiinflamatorio).
medicamento(prednisona, corticoide).
medicamento(oseltamivir, antiviral).

severidad(resfriado_comun, leve).
severidad(bronquitis, moderada).
severidad(neumonia, grave).
severidad(asma, moderada).
severidad(covid19, grave).
severidad(gripe, moderada).

especialista(neumonia, neumologo).
especialista(asma, neumologo).
especialista(bronquitis, medico_general).
especialista(covid19, infectologo).
especialista(gripe, medico_general).
especialista(resfriado_comun, medico_general).

% ======================= REGLAS DE INFERENCIA ===========================
diagnostico(resfriado_comun) :-
    sintoma(congestion_nasal),
    sintoma(estornudos),
    sintoma(dolor_garganta),
    \+ sintoma(fiebre_alta),
    \+ sintoma(dificultad_respiratoria).

diagnostico(gripe) :-
    sintoma(fiebre_alta),
    sintoma(dolor_muscular),
    sintoma(fatiga),
    sintoma(dolor_cabeza),
    (sintoma(tos) ; sintoma(dolor_garganta)).

diagnostico(bronquitis) :-
    sintoma(tos_persistente),
    sintoma(expectoracion),
    sintoma(fatiga),
    \+ sintoma(fiebre_alta),
    duracion_sintomas(mas_de_3_dias).

diagnostico(neumonia) :-
    sintoma(fiebre_alta),
    sintoma(dificultad_respiratoria),
    sintoma(dolor_pecho),
    sintoma(tos_con_flema),
    (resultado_examen(radiografia, anormal) ; sintoma(escalofrios)).

diagnostico(asma) :-
    sintoma(dificultad_respiratoria),
    sintoma(sibilancias),
    sintoma(opresion_pecho),
    (factor_riesgo(alergias) ; historial_medico(asma_familiar)).

diagnostico(covid19) :-
    sintoma(fiebre),
    sintoma(tos_seca),
    (sintoma(perdida_olfato) ; sintoma(perdida_gusto)),
    (sintoma(dificultad_respiratoria) ; sintoma(fatiga)).

urgencia_medica(alta) :-
    (sintoma(dificultad_respiratoria_severa) ; sintoma(dolor_pecho_intenso) ; sintoma(confusion_mental)).

urgencia_medica(moderada) :-
    sintoma(fiebre_alta),
    sintoma(dificultad_respiratoria),
    \+ urgencia_medica(alta).

urgencia_medica(baja) :-
    \+ urgencia_medica(alta),
    \+ urgencia_medica(moderada).

requiere_antibiotico :-
    (diagnostico(neumonia) ; diagnostico(bronquitis)),
    sintoma(fiebre_alta).

requiere_broncodilatador :-
    (diagnostico(asma) ; sintoma(sibilancias) ; sintoma(opresion_pecho)).

requiere_aislamiento :-
    (diagnostico(covid19) ; diagnostico(gripe)),
    sintoma(fiebre).

requiere_hospitalizacion :-
    diagnostico(neumonia),
    (edad_paciente(mayor_65) ; urgencia_medica(alta)).

tratamiento_domiciliario :-
    (diagnostico(resfriado_comun) ; diagnostico(bronquitis)),
    urgencia_medica(baja).

requiere_especialista :-
    diagnostico(Enfermedad),
    severidad(Enfermedad, grave).

duracion_estimada(resfriado_comun, '7-10 dias').
duracion_estimada(gripe, '7-14 dias').
duracion_estimada(bronquitis, '2-3 semanas').
duracion_estimada(neumonia, '2-4 semanas').
duracion_estimada(asma, 'cronica - requiere manejo').
duracion_estimada(covid19, '2-6 semanas').

% ======================= MOTOR DE INFERENCIA ============================
inferencia_adelante :-
    diagnostico(Enfermedad),
    write('DIAGNOSTICO ENCONTRADO: '), write(Enfermedad), nl,
    mostrar_recomendaciones(Enfermedad),
    fail.
inferencia_adelante.

confirmar_diagnostico(Enfermedad) :-
    write('Verificando diagnostico de '), write(Enfermedad), write('...'), nl,
    diagnostico(Enfermedad),
    write('CONFIRMADO: '), write(Enfermedad), nl,
    mostrar_recomendaciones(Enfermedad).

% ======================= SISTEMA DE CONSULTA ============================
iniciar_consulta :-
    write('========================================'), nl,
    write('SISTEMA EXPERTO MEDICO RESPIRATORIO'), nl,
    write('========================================'), nl,
    limpiar_base_datos,
    obtener_datos_paciente,
    realizar_diagnostico,
    mostrar_resultados.

limpiar_base_datos :-
    retractall(sintoma(_)),
    retractall(factor_riesgo(_)),
    retractall(resultado_examen(_, _)),
    retractall(edad_paciente(_)),
    retractall(historial_medico(_)).

obtener_datos_paciente :-
    write('=== RECOLECCION DE DATOS DEL PACIENTE ==='), nl,
    obtener_edad,
    obtener_sintomas,
    obtener_factores_riesgo,
    obtener_examenes.

obtener_edad :-
    write('Edad del paciente (menor_18/adulto/mayor_65): '),
    read(Edad),
    assert(edad_paciente(Edad)).

obtener_sintomas :-
    write('=== SINTOMAS ==='), nl,
    preguntar_sintoma(fiebre, 'Tiene fiebre?'),
    preguntar_sintoma(fiebre_alta, 'Tiene fiebre alta (>38.5C)?'),
    preguntar_sintoma(tos, 'Tiene tos?'),
    preguntar_sintoma(tos_seca, 'La tos es seca?'),
    preguntar_sintoma(tos_persistente, 'La tos es persistente (>3 dias)?'),
    preguntar_sintoma(tos_con_flema, 'Tiene tos con flema/esputo?'),
    preguntar_sintoma(expectoracion, 'Tiene expectoracion?'),
    preguntar_sintoma(dificultad_respiratoria, 'Tiene dificultad para respirar?'),
    preguntar_sintoma(dificultad_respiratoria_severa, 'Tiene dificultad respiratoria severa?'),
    preguntar_sintoma(sibilancias, 'Escucha silbidos al respirar?'),
    preguntar_sintoma(dolor_pecho, 'Tiene dolor en el pecho?'),
    preguntar_sintoma(dolor_pecho_intenso, 'El dolor de pecho es intenso?'),
    preguntar_sintoma(opresion_pecho, 'Siente opresion en el pecho?'),
    preguntar_sintoma(dolor_garganta, 'Tiene dolor de garganta?'),
    preguntar_sintoma(congestion_nasal, 'Tiene congestion nasal?'),
    preguntar_sintoma(estornudos, 'Tiene estornudos frecuentes?'),
    preguntar_sintoma(dolor_muscular, 'Tiene dolores musculares?'),
    preguntar_sintoma(dolor_cabeza, 'Tiene dolor de cabeza?'),
    preguntar_sintoma(fatiga, 'Se siente muy cansado/fatigado?'),
    preguntar_sintoma(escalofrios, 'Tiene escalofrios?'),
    preguntar_sintoma(perdida_olfato, 'Ha perdido el olfato?'),
    preguntar_sintoma(perdida_gusto, 'Ha perdido el gusto?'),
    preguntar_sintoma(confusion_mental, 'Tiene confusion mental?').

preguntar_sintoma(Sintoma, Pregunta) :-
    write(Pregunta), write(' (si/no): '),
    read(Respuesta),
    (Respuesta = si -> assert(sintoma(Sintoma)) ; true).

obtener_factores_riesgo :-
    write('=== FACTORES DE RIESGO ==='), nl,
    preguntar_factor(alergias, 'Tiene alergias conocidas?'),
    preguntar_factor(fumador, 'Es fumador?'),
    preguntar_factor(exposicion_contaminacion, 'Exposicion a contaminacion?'),
    preguntar_factor(contacto_enfermo, 'Contacto con personas enfermas?').

preguntar_factor(Factor, Pregunta) :-
    write(Pregunta), write(' (si/no): '),
    read(Respuesta),
    (Respuesta = si -> assert(factor_riesgo(Factor)) ; true).

obtener_examenes :-
    write('=== EXAMENES MEDICOS ==='), nl,
    write('Se realizo radiografia de torax? (si/no): '),
    read(RespuestaRx),
    (RespuestaRx = si ->
        (write('Resultado (normal/anormal): '),
         read(ResultadoRx),
         assert(resultado_examen(radiografia, ResultadoRx)))
    ; true).

realizar_diagnostico :-
    write(''), nl,
    write('=== PROCESANDO DIAGNOSTICO ==='), nl,
    inferencia_adelante.

mostrar_resultados :-
    write(''), nl,
    write('=== RESUMEN FINAL ==='), nl,
    mostrar_diagnosticos_encontrados,
    mostrar_nivel_urgencia,
    mostrar_recomendaciones_generales.

mostrar_diagnosticos_encontrados :-
    write('DIAGNOSTICOS POSIBLES:'), nl,
    (diagnostico(Enfermedad) ->
        (write('- '), write(Enfermedad), nl,
         duracion_estimada(Enfermedad, Duracion),
         write('  Duracion estimada: '), write(Duracion), nl,
         fail)
    ; write('- No se encontraron diagnosticos especificos'), nl),
    !.

mostrar_nivel_urgencia :-
    write(''), nl,
    write('NIVEL DE URGENCIA: '),
    (urgencia_medica(Nivel) ->
        (write(Nivel), nl,
         recomendacion_urgencia(Nivel))
    ; (write('No determinado'), nl)).

recomendacion_urgencia(alta) :-
    write('ACUDIR INMEDIATAMENTE A EMERGENCIAS'), nl.
recomendacion_urgencia(moderada) :-
    write('Consultar medico en las proximas 24 horas'), nl.
recomendacion_urgencia(baja) :-
    write('Monitoreo en casa, consultar si empeora'), nl.

mostrar_recomendaciones(Enfermedad) :-
    write(''), nl,
    write('RECOMENDACIONES PARA '), write(Enfermedad), write(':'), nl,
    mostrar_tratamiento(Enfermedad),
    mostrar_especialista_recomendado(Enfermedad),
    mostrar_medidas_adicionales(Enfermedad).

mostrar_tratamiento(resfriado_comun) :-
    write('- Reposo, hidratacion, analgesicos si es necesario'), nl.
mostrar_tratamiento(gripe) :-
    write('- Reposo, hidratacion, antivirales si se inicia temprano'), nl,
    (requiere_aislamiento -> write('- AISLAMIENTO requerido'), nl ; true).
mostrar_tratamiento(bronquitis) :-
    write('- Expectorantes, hidratacion, evitar irritantes'), nl,
    (requiere_antibiotico -> write('- Antibioticos indicados'), nl ; true).
mostrar_tratamiento(neumonia) :-
    write('- Antibioticos, reposo, hidratacion'), nl,
    (requiere_hospitalizacion -> write('- HOSPITALIZACION recomendada'), nl ; true).
mostrar_tratamiento(asma) :-
    write('- Broncodilatadores, evitar desencadenantes'), nl,
    (requiere_broncodilatador -> write('- Broncodilatador indicado'), nl ; true).
mostrar_tratamiento(covid19) :-
    write('- Aislamiento, monitoreo, soporte sintomatico'), nl,
    write('- AISLAMIENTO OBLIGATORIO'), nl.

mostrar_especialista_recomendado(Enfermedad) :-
    (especialista(Enfermedad, Especialista) ->
        (write('- Consultar: '), write(Especialista), nl)
    ; true).

mostrar_medidas_adicionales(Enfermedad) :-
    (severidad(Enfermedad, grave) ->
        write('- Seguimiento medico estrecho requerido'), nl
    ; true).

mostrar_recomendaciones_generales :-
    write(''), nl,
    write('RECOMENDACIONES GENERALES:'), nl,
    (requiere_antibiotico ->
        write('- Tratamiento antibiotico indicado'), nl ; true),
    (requiere_broncodilatador ->
        write('- Broncodilatador recomendado'), nl ; true),
    (requiere_aislamiento ->
        write('- Aislamiento domiciliario necesario'), nl ; true),
    (tratamiento_domiciliario ->
        write('- Tratamiento en casa apropiado'), nl ; true),
    write('- Mantener hidratacion adecuada'), nl,
    write('- Monitorear evolucion de sintomas'), nl,
    write('- Consultar si los sintomas empeoran'), nl.

% ======================= INICIALIZACION ================================
:- write('Sistema Experto Medico cargado exitosamente!'), nl,
   write('API HTTP disponible en http://localhost:8080/diagnostico'), nl,
   write('Escriba "iniciar_consulta." para modo interactivo.'), nl.

% Hecho auxiliar para bronquitis (siempre verdadero para pruebas)
duracion_sintomas(mas_de_3_dias).

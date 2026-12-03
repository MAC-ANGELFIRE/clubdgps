import type { Raw } from "./bank1";

// PRNG determinista para selección estable de distractores del mismo dominio
function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const rand = makeRng(20250723);

function pickOther<T>(arr: T[], count: number, excludeIdx: number): T[] {
  const pool = arr.filter((_, idx) => idx !== excludeIdx);
  const res: T[] = [];
  while (res.length < count && pool.length) {
    const i = Math.floor(rand() * pool.length);
    res.push(pool.splice(i, 1)[0]);
  }
  return res;
}

const out: Raw[] = [];

/* ============================================================================
 * 1. MARCO JURÍDICO DE CENTROS LABORALES SALUDABLES (24 normas/artículos × 2 = 48)
 * ============================================================================ */
const normasLaborales: [string, string, "medio" | "avanzado"][] = [
  ["Decreto N° 14.390/92 (Art. general de Salud Ocupacional)", "Aprueba el Reglamento General Técnico de Seguridad, Higiene y Medicina en el Trabajo y exige un Programa de Salud Ocupacional en todo lugar de trabajo", "medio"],
  ["Decreto N° 14.390/92 (Umbral de 150 trabajadores)", "Exige servicios internos propios de seguridad, higiene industrial y medicina del trabajo en establecimientos con 150 o más trabajadores (incluidos administrativos)", "avanzado"],
  ["Decreto N° 14.390/92 (Controles en tareas insalubres)", "Dispone exámenes médicos periódicos gratuitos cada 6 meses para trabajadores expuestos a ambientes insalubres o tareas peligrosas", "avanzado"],
  ["Decreto N° 14.390/92 (Art. 16 sobre accidentes graves)", "Obliga al empleador a comunicar de inmediato a la Dirección de Salud y Seguridad Ocupacional todo accidente laboral grave o fatal", "avanzado"],
  ["Ley N° 213/93 Código del Trabajo (Art. 194 - Jornada diurna)", "Fija la jornada ordinaria diurna máxima de adultos en 8 horas diarias o 48 horas semanales", "medio"],
  ["Ley N° 213/93 Código del Trabajo (Jornada nocturna)", "Limita el trabajo nocturno (entre las 20:00 y las 06:00 horas) a un máximo de 7 horas diarias o 42 horas semanales", "avanzado"],
  ["Ley N° 213/93 y Ley N° 496/95 (Art. 198 - Jornada insalubre)", "Limita la jornada en lugares insalubres o peligrosos a 6 horas diarias o 36 semanales con salario equivalente a 8 horas y sin horas extras", "avanzado"],
  ["Ley N° 213/93 y Ley N° 496/95 (Art. 127 - Menores de 18 años)", "Garantiza a trabajadores adolescentes jornada máxima de 6 h diarias / 36 semanales y vacaciones anuales no inferiores a 25 días hábiles", "avanzado"],
  ["Ley N° 213/93 y Ley N° 496/95 (Art. 218 - Escala de vacaciones)", "Establece vacaciones remuneradas mínimas de 12 días corridos (hasta 5 años), 18 días (más de 5 a 10 años) y 30 días (más de 10 años de antigüedad)", "medio"],
  ["Ley N° 213/93 Código del Trabajo (Título V, Arts. 272-282)", "Consagra el derecho del trabajador a protección eficaz en materia de seguridad, higiene y comodidad en el trabajo", "medio"],
  ["Ley N° 729/1961 (Antecedente del Código Laboral)", "Sancionó el histórico Código del Trabajo de 1961, posteriormente sustituido y modernizado por la Ley N° 213/93 y la Ley N° 496/95", "avanzado"],
  ["Ley N° 825/96 (Protección a los No Fumadores)", "Prohíbe fumar en recintos cerrados públicos, transporte de pasajeros, aulas, centros de salud, oficinas de atención y lugares cerrados de trabajo", "medio"],
  ["Ley N° 836/80 (Código Sanitario de la República)", "Constituye el marco legal sanitario nacional bajo rectoría del MSPBS sobre vigilancia epidemiológica, saneamiento, alimentos y salud ocupacional", "medio"],
  ["Ley N° 3803/09 y mod. Ley N° 6211/18 (PAP y Mamografía)", "Concede licencia anual remunerada a toda trabajadora del sector público o privado para realizarse exámenes de Papanicolaou y Mamografía", "medio"],
  ["Ley N° 5508/15 (Art. 11 - Permiso ordinario de maternidad)", "Otorga 18 semanas ininterrumpidas de permiso de maternidad remunerado para toda trabajadora", "medio"],
  ["Ley N° 5508/15 (Permiso extraordinario de 24 semanas)", "Amplía el permiso de maternidad a 24 semanas en nacimientos antes de la semana 35, peso menor a 2.000 g o cuidados especiales en incubadora", "avanzado"],
  ["Ley N° 5508/15 (Permiso irrenunciable de paternidad)", "Concede al padre trabajador 2 semanas (14 días corridos) posteriores al parto, con goce de sueldo a cargo del empleador e irrenunciables", "medio"],
  ["Ley N° 5508/15 y Decreto N° 7550/17 (Permiso de lactancia)", "Garantiza 90 minutos diarios remunerados de lactancia hasta los 7 meses del bebé, extensibles a 60 minutos diarios hasta los 24 meses con indicación médica", "avanzado"],
  ["Ley N° 5508/15 y Ley N° 6453/19 (Salas de Lactancia)", "Obliga a habilitar salas de lactancia materna higiénicas y privadas en instituciones y establecimientos donde trabajen o estudien 10 o más mujeres", "avanzado"],
  ["Ley N° 6280/19 (Art. 13 - Próstata y Colon)", "Otorga 2 días laborales con goce de sueldo al año a trabajadores del país para exámenes preventivos de cáncer de próstata y de colon", "medio"],
  ["Ley N° 6738/21 (Régimen de Teletrabajo)", "Regula el teletrabajo voluntario, flexible y reversible en relación de dependencia con igualdad de derechos frente al trabajo presencial", "medio"],
  ["Ley N° 6738/21 (Derecho a la desconexión digital)", "Garantiza al menos 12 horas continuas sin obligación de responder comunicaciones laborales fuera de horario, descansos, permisos o feriados", "avanzado"],
  ["Ley N° 5766/16 (Modificatoria del Art. 56 de la Ley 1626/00)", "Regula el permiso especial con goce de sueldo para servidores públicos de carrera que realizan becas de posgrado en el exterior afines a su institución", "avanzado"],
  ["Ley N° 6849/21 (Modificatoria del Art. 54 de la Ley 1626/00)", "Regula permisos especiales sin goce de sueldo en la función pública para otra repartición (1 año), organismos internacionales (4 años) y cargos electivos", "avanzado"],
];

normasLaborales.forEach(([norma, contenido, lvl], idx) => {
  const [d1, d2] = pickOther(normasLaborales, 2, idx);
  out.push([
    lvl,
    "Centros Laborales Saludables",
    `En la documentación oficial de Centros Laborales Saludables de la DGPS, ¿qué establece específicamente ${norma}?`,
    contenido,
    d1[1],
    d2[1],
    `${norma}: ${contenido}.`,
  ]);
  const [n1, n2] = pickOther(normasLaborales, 2, idx);
  out.push([
    lvl,
    "Centros Laborales Saludables",
    `¿A qué norma del marco de Centros Laborales Saludables corresponde esta disposición: "${contenido}"?`,
    norma,
    n1[0],
    n2[0],
    `Esa disposición está establecida en ${norma}.`,
  ]);
});

/* ============================================================================
 * 2. POLÍTICA NACIONAL DE PROMOCIÓN DE LA SALUD Y GUÍA DE ENTORNOS (22 × 2 = 44)
 * ============================================================================ */
const ejesYConceptosPNPS: [string, string, "medio" | "avanzado"][] = [
  ["Eje 1 de la PNPS 2021-2030 (Entornos saludables clave)", "Prioriza fortalecer familias, escuelas, centros laborales y municipios como escenarios cotidianos protectores de la salud", "medio"],
  ["Eje 2 de la PNPS 2021-2030 (Desarrollo de competencias)", "Impulsa capacidades técnicas y ciudadanas para el empoderamiento sobre la salud y sus determinantes sociales, culturales, ambientales, económicos y políticos", "avanzado"],
  ["Eje 3 de la PNPS 2021-2030 (Participación y sociedad civil)", "Promueve la participación activa, el empoderamiento comunitario y el compromiso organizado de la sociedad civil en las decisiones de salud", "medio"],
  ["Eje 4 de la PNPS 2021-2030 (Coordinación intersectorial)", "Articula ministerios, gobiernos locales y sectores diversos para incidir sobre los determinantes sociales, el bienestar y la gobernanza", "avanzado"],
  ["Eje 5 de la PNPS 2021-2030 (Integración en las RIISS)", "Incorpora de forma efectiva y transversal la promoción de la salud en la organización y gestión de las Redes Integradas e Integrales de Servicios de Salud", "avanzado"],
  ["Misión de la Dirección General de Promoción de la Salud", "Promover e impulsar la participación activa de los sectores públicos y privados en los lineamientos de promoción para fortalecer Salud en Todas las Políticas", "medio"],
  ["Visión de la Dirección General de Promoción de la Salud", "Situar a la Promoción de la Salud como prioridad fundamental en las políticas y programas del Sistema Nacional de Salud", "medio"],
  ["Resolución S.G. N° 193 del MSPBS", "Aprueba oficialmente la Guía para la Implementación de Entornos Saludables elaborada por la Dirección General de Promoción de la Salud", "avanzado"],
  ["Paso de Socialización en Municipio Saludable", "Presentar e informar oficialmente los alcances y beneficios de la estrategia al Intendente Municipal y su equipo de gobierno", "medio"],
  ["Fase de Sensibilización en Municipio Saludable", "Motivar el compromiso de autoridades municipales, Consejo Local de Salud y ciudadanía, concretando la Carta de Interés y el Acta/Carta Compromiso", "medio"],
  ["Fase de Organización en Municipio Saludable", "Conformar el Grupo Conductor y la Sala de Situación junto al Consejo Local de Salud para liderar diagnóstico, planificación y evaluación", "avanzado"],
  ["Fase de Planificación Participativa en Municipio Saludable", "Realizar el diagnóstico local e integrar un Plan de Acción con objetivos, indicadores de promoción, recursos y responsables en cinco dimensiones", "medio"],
  ["Fase de Ejecución Participativa en Municipio Saludable", "Poner en marcha las actividades y proyectos del Plan Local de Salud mediante corresponsabilidad municipal, intersectorial y vecinal", "medio"],
  ["Seguimiento, Monitoreo y Evaluación Participativa", "Aplicar de forma transversal durante todo el proceso instrumentos que midan avances e identifiquen factores facilitadores y limitantes", "avanzado"],
  ["Acreditación como Municipio Saludable por el MSPBS", "Reconocimiento otorgado por la cartera sanitaria al verificar Carta Compromiso, Grupo Conductor, Planificación Participativa y avances documentados", "avanzado"],
  ["Componente 1 de Escuela Saludable (Educación integral)", "Garantizar calidad educativa y educación para la salud con enfoque integral y habilidades para la vida en el currículo escolar", "medio"],
  ["Componente 2 de Escuela Saludable (Atención y nutrición)", "Articular atención básica de salud con la USF, alimentación escolar equilibrada, cantina saludable y vigilancia nutricional", "medio"],
  ["Componente 3 de Escuela Saludable (Entorno físico y biopsicosocial)", "Asegurar políticas escolares saludables, agua segura, saneamiento, prevención de riesgos físicos y clima de convivencia sin violencia", "avanzado"],
  ["Componente 4 de Escuela Saludable (Participación comunitaria)", "Impulsar proyectos comunitarios participativos e igualdad de oportunidades integrando escuela, familias y comunidad local", "medio"],
  ["Criterio de vivienda saludable en Familias Saludables (literal d)", "Asegurar que la vivienda y el entorno físico familiar cumplan estándares de salud pública y brinden un espacio libre de riesgos", "medio"],
  ["Criterio de multiplicación comunitaria en Familias Saludables (literal e)", "Lograr que la familia participe en acciones comunales y difunda entre otras familias vecinas las prácticas saludables aprendidas", "avanzado"],
  ["Criterios del ciclo de vida familiar en Familias Saludables (literales f y g)", "Reconocer el cambio permanente de la familia (llegada, crecimiento y partida de hijos) y adaptarse exitosamente a los desafíos de cada etapa", "avanzado"],
];

ejesYConceptosPNPS.forEach(([titulo, desc, lvl], idx) => {
  const [d1, d2] = pickOther(ejesYConceptosPNPS, 2, idx);
  out.push([
    lvl,
    "Promoción de la salud",
    `Dentro del marco técnico de la DGPS del MSPBS, ¿qué caracteriza a "${titulo}"?`,
    desc,
    d1[1],
    d2[1],
    `${titulo}: ${desc}.`,
  ]);
  const [t1, t2] = pickOther(ejesYConceptosPNPS, 2, idx);
  out.push([
    lvl,
    "Promoción de la salud",
    `¿A qué eje, fase o componente oficial del MSPBS corresponde: "${desc}"?`,
    titulo,
    t1[0],
    t2[0],
    `Corresponde a: ${titulo}.`,
  ]);
});

/* ============================================================================
 * 3. MANUAL DE ORGANIZACIÓN DE SERVICIOS EN EL MARCO DE LAS RIISS v19 (18 × 2 = 36)
 * ============================================================================ */
const itemsRIISS: [string, string, "medio" | "avanzado"][] = [
  ["Unidad de Salud de la Familia Estándar (USF-E)", "Establecimiento de Primer Nivel y baja complejidad que actúa como puerta de entrada con población y territorio social adscriptos", "medio"],
  ["Unidad de Salud de la Familia Satélite (USF-S)", "Dispositivo del Primer Nivel vinculado funcionalmente a una USF de referencia para acercar atención periódica a comunidades dispersas", "avanzado"],
  ["Unidad de Salud de la Familia Móvil / Indígena", "Modalidad itinerante o intercultural del Primer Nivel diseñada para garantizar acceso equitativo a poblaciones rurales dispersas y pueblos indígenas", "avanzado"],
  ["Unidad de Salud de la Familia Ampliada (USF-A)", "Establecimiento del Primer Nivel con horario y cartera ampliados que incrementa la capacidad resolutiva cercana a la comunidad", "avanzado"],
  ["Centro Ambulatorio de Especialidades y Diagnóstico (CAES)", "Establecimiento del Segundo Nivel de mediana complejidad que ofrece consultas de especialidades básicas y apoyo diagnóstico sin internación", "avanzado"],
  ["Hospital Básico o Distrital en la RIISS", "Establecimiento del Segundo Nivel de mediana complejidad con urgencias, internación en especialidades troncales y apoyo diagnóstico distrital", "medio"],
  ["Hospital General o Regional en la RIISS", "Establecimiento del Tercer Nivel de alta complejidad con alcance departamental o regional, especialidades médico-quirúrgicas y terapia intensiva", "medio"],
  ["Hospital Especializado o Instituto Nacional (Cuarto Nivel)", "Establecimiento de máxima complejidad especializada y referencia nacional (como INCAN, INERAM, IMT o Pediátrico Acosta Ñú)", "avanzado"],
  ["Resolución S.G. N° 423/19 del MSPBS", "Norma ministerial que aprueba el Manual de Organización de los Servicios de Salud en el marco de las RIISS y la Cartera de Servicios por Niveles", "avanzado"],
  ["Sistema de Referencia en las RIISS", "Envío fundado y documentado de un usuario desde un establecimiento de menor complejidad a otro de mayor capacidad resolutiva", "medio"],
  ["Sistema de Retorno o Contrarreferencia en las RIISS", "Respuesta formal del hospital o especialista hacia la USF de origen con diagnóstico y plan terapéutico para asegurar seguimiento continuo", "medio"],
  ["Adscripción territorial y poblacional en APS", "Asignación precisa de familias y área geográfica a un Equipo de Salud de la Familia responsable de su cuidado longitudinal", "avanzado"],
  ["Dispensarización familiar y comunitaria", "Registro y clasificación dinámica de los habitantes según su condición de salud y factores de riesgo para programar acciones promocionales y preventivas", "avanzado"],
  ["Agente Comunitario de Salud en la USF", "Integrante del equipo que enlaza cultural y territorialmente a la USF con los hogares mediante visitas, educación sanitaria y detección de necesidades", "medio"],
  ["Cartera de Servicios por Curso de Vida", "Instrumento normativo que define las prestaciones integrales garantizadas según etapa vital y nivel de complejidad dentro de la RIISS", "avanzado"],
  ["Atributo de longitudinalidad en la RIISS", "Relación de cuidado continua a lo largo del tiempo entre el equipo de salud y las personas en todas las etapas de su vida, sanas o enfermas", "avanzado"],
  [" Dispositivos de Salud Mental en el Primer Nivel RIISS", "Atención psicosocial, promoción del bienestar emocional, prevención comunitaria y consultoría articulada con los Equipos de Salud de la Familia", "medio"],
  ["Decreto N° 7833/2011 sobre redes sanitarias", "Autoriza la implementación coordinada de Redes Integradas de Servicios de Salud articulando redes del MSPBS y del IPS", "avanzado"],
];

itemsRIISS.forEach(([elem, rol, lvl], idx) => {
  const cleanElem = elem.trim();
  const [d1, d2] = pickOther(itemsRIISS, 2, idx);
  out.push([
    lvl,
    "Servicios de Salud (RIISS)",
    `Según el Manual de Organización en el marco de las RIISS v19 del MSPBS, ¿cuál es la función o definición de "${cleanElem}"?`,
    rol,
    d1[1],
    d2[1],
    `${cleanElem}: ${rol}.`,
  ]);
  const [e1, e2] = pickOther(itemsRIISS, 2, idx);
  out.push([
    lvl,
    "Servicios de Salud (RIISS)",
    `En el Manual de las RIISS Paraguay, ¿qué establecimiento, norma o mecanismo se define como: "${rol}"?`,
    cleanElem,
    e1[0].trim(),
    e2[0].trim(),
    `Corresponde a ${cleanElem}.`,
  ]);
});

/* ============================================================================
 * 4. LAS 12 GUÍAS ALIMENTARIAS DEL PARAGUAY Y NUTRICIÓN PREVENTIVA (20 × 2 = 40)
 * ============================================================================ */
const guiasAlimentarias: [string, string, "medio" | "avanzado"][] = [
  ["Combinar diariamente alimentos de los 7 grupos de la Olla Nutricional", "Asegura el aporte equilibrado de macronutrientes, vitaminas, minerales y fibra sin carencias ni excesos", "medio"],
  ["Consumir todos los días al menos 2 porciones de verduras y 3 frutas de distintos colores", "Aporta antioxidantes diversos, potasio, vitaminas A y C y fibra que previenen cardiopatías, ACV y cánceres digestivos", "medio"],
  ["Consumir leche, yogur o queso diariamente (preferentemente bajos en grasa y sal)", "Garantiza calcio biodisponible y proteínas de calidad para la salud ósea en crecimiento, embarazo, lactancia y adultez mayor", "medio"],
  ["Comer carnes magras sin grasa visible 4 a 5 veces por semana e incluir pescado o menudencias como hígado", "Provee hierro hemínico altamente absorbible, zinc, vitamina B12 y ácidos grasos omega 3 cardioprotectores", "avanzado"],
  ["Consumir legumbres secas (poroto, lenteja, garbanzo, soja) con cereales al menos 2 a 3 veces por semana", "Sustituye saludablemente a la carne aportando proteína completa sin colesterol, hierro vegetal, magnesio y fibra soluble", "medio"],
  ["Usar aceites vegetales en pequeña cantidad y evitar grasas animales y frituras", "Previene dislipidemias, aterosclerosis e inflamación endotelial al reducir grasas saturadas, trans y compuestos oxidados", "medio"],
  ["Moderar el consumo de azúcares, dulces, mieles, golosinas y bebidas gaseosas o jugos azucarados", "Previene caries dental, sobrepeso, obesidad, resistencia a la insulina, diabetes tipo 2 e hígado graso", "medio"],
  ["Disminuir la sal en las comidas utilizando siempre sal yodada y hierbas aromáticas naturales", "Controla la presión arterial reduciendo el riesgo de infarto y ACV, al tiempo que previene trastornos por deficiencia de yodo", "medio"],
  ["Beber al menos 8 vasos de agua potable segura distribuida a lo largo del día", "Mantiene la termorregulación, la función renal, el tránsito intestinal y el rendimiento cognitivo y físico sin sumar calorías", "medio"],
  ["Evitar las bebidas alcohólicas o limitarlas estrictamente fuera del embarazo, conducción y adolescencia", "Previene siniestros viales, violencia, hepatopatías, hipertensión, trastornos del sueño y al menos siete tipos de cáncer", "avanzado"],
  ["Realizar de 30 a 60 minutos diarios de actividad física acumulada acorde a la edad", "Potencia el gasto energético saludable, la sensibilidad a la insulina, la masa muscular, la densidad ósea y el bienestar mental", "medio"],
  ["Cuidar la higiene en la selección, preparación y conservación de los alimentos en el hogar y cantinas", "Corta la transmisión de enfermedades transmitidas por alimentos (ETA), parasitosis y diarreas agudas", "medio"],
  ["Incluir semillas de chía, lino o sésamo trituradas o hidratadas en desayunos y ensaladas", "Aporta ácido alfa-linolénico (omega 3 vegetal), mucílagos prebióticos, calcio vegetal y saciedad prolongada", "avanzado"],
  ["Preferir mandioca o batata hervida o al horno acompañada de ensalada cruda antes que productos de panadería refinada", "Ofrece carbohidratos complejos sin aditivos ni sodio industrial y reduce la carga glucémica de la comida", "avanzado"],
  ["Acompañar platos de lentejas, porotos o espinaca con jugo natural de limón, naranja o ensalada de locote fresco", "El ácido ascórbico (vitamina C) reduce el hierro férrico a ferroso, multiplicando su absorción intestinal", "avanzado"],
  ["Separar el consumo de café, té negro o mate cocido al menos una hora respecto del almuerzo y la cena", "Evita que taninos y polifenoles formen complejos insolubles que inhiben la absorción del hierro vegetal", "avanzado"],
  ["Priorizar métodos culinarios al vapor, hervido corto, plancha u horno moderado en lugar de fritura profunda", "Conserva vitaminas termosensibles e hidrosolubles y evita incorporar calorías lipídicas oxidadas", "medio"],
  ["Revisar los sellos e información nutricional por porción y por 100 g antes de adquirir alimentos envasados", "Permite detectar exceso oculto de sodio, azúcares libres, grasas saturadas y grasas trans industriales", "avanzado"],
  ["Sostener lactancia materna exclusiva hasta los 6 meses y complementaria oportuna hasta los 2 años o más", "Brinda inmunoglobulinas, programación metabólica protectora frente a obesidad futura y vínculo afectivo seguro", "medio"],
  ["Compartir las comidas principales en mesa familiar sin pantallas encendidas", "Mejora la autorregulación de hambre y saciedad, fortalece la comunicación familiar y fomenta mejores elecciones alimentarias", "medio"],
];

guiasAlimentarias.forEach(([practica, fundamento, lvl], idx) => {
  const [d1, d2] = pickOther(guiasAlimentarias, 2, idx);
  out.push([
    lvl,
    "Alimentación",
    `En el marco de las Guías Alimentarias del Paraguay y la nutrición preventiva, ¿cuál es el fundamento sanitario de "${practica}"?`,
    fundamento,
    d1[1],
    d2[1],
    `${practica}: ${fundamento}.`,
  ]);
  const [p1, p2] = pickOther(guiasAlimentarias, 2, idx);
  out.push([
    lvl,
    "Alimentación",
    `¿Qué práctica de las Guías Alimentarias del Paraguay produce directamente este beneficio: "${fundamento}"?`,
    practica,
    p1[0],
    p2[0],
    `La práctica recomendada es: ${practica.toLowerCase()}.`,
  ]);
});

/* ============================================================================
 * 5. SALUD MENTAL, ESTILO DE VIDA Y ENTORNOS SALUDABLES EN ACCIÓN (36 × 2 = 72)
 * ============================================================================ */
const accionesSaludIntegral: [string, string, string, "medio" | "avanzado"][] = [
  ["Salud mental", "Implementar pausas de respiración diafragmática lenta (4-6 respiraciones por minuto) durante momentos de tensión", "Estimula el nervio vago y el sistema parasimpático, reduciendo frecuencia cardíaca, presión arterial y ansiedad aguda", "avanzado"],
  ["Salud mental", "Promover clubes de lectura, arte, deporte y voluntariado barrial en jóvenes y personas mayores", "Fortalece el capital social, el sentido de propósito vital y protege frente al aislamiento y la depresión", "medio"],
  ["Salud mental", "Capacitar a supervisores laborales en liderazgo empático, carga justa y reconocimiento del esfuerzo", "Disminuye factores de riesgo psicosocial, previene el síndrome de burnout y reduce el ausentismo por estrés", "avanzado"],
  ["Salud mental", "Aplicar protocolos escolares de convivencia participativa y mediación entre pares", "Previene el acoso escolar (bullying y ciberbullying) y construye un entorno psicosocial seguro para aprender", "medio"],
  ["Salud mental", "Exponer la vista a luz solar natural durante los primeros 30 minutos de la mañana", "Sincroniza el reloj circadiano hipotalámico, mejora el estado de alerta diurno y favorece la secreción nocturna de melatonina", "avanzado"],
  ["Salud mental", "Evitar el uso de alcohol o automedicación con sedantes para afrontar duelos o preocupaciones", "Previene dependencia química, rebote ansioso, fragmentación del sueño y agravamiento de cuadros depresivos", "medio"],
  ["Salud mental", "Practicar la escucha activa sin juicios ni sermones cuando un adolescente expresa angustia", "Genera confianza psicológica para detectar señales tempranas de riesgo y facilitar la consulta oportuna en la red de salud", "medio"],
  ["Salud mental", "Establecer límites claros a las notificaciones laborales fuera de horario conforme a la Ley N° 6738/21", "Protege la recuperación cognitiva, la convivencia familiar y previene la fatiga crónica por hiperconectividad", "avanzado"],
  ["Actividad física", "Interrumpir la sedestación laboral o estudiantil con 3 a 5 minutos de caminata o movilidad cada 45-60 minutos", "Activa la lipoproteína lipasa muscular, atenúa picos posprandiales de glucosa e insulina y alivia la sobrecarga lumbar", "avanzado"],
  ["Actividad física", "Incluir ejercicios de fuerza de grandes grupos musculares al menos 2 veces por semana en adultos y mayores", "Previene la sarcopenia y la osteoporosis, eleva la tasa metabólica basal y mejora la sensibilidad periférica a la insulina", "avanzado"],
  ["Actividad física", "Incorporar ejercicios multicomponente (equilibrio, marcha, fuerza y flexibilidad) 3 o más días por semana en mayores de 65 años", "Reduce significativamente el riesgo de caídas, fracturas de cadera y pérdida de independencia funcional", "avanzado"],
  ["Actividad física", "Habilitar ciclovías conectadas, veredas iluminadas y plazas equipadas desde el Plan de Municipio Saludable", "Modifica el entorno urbano para facilitar el transporte activo diario de toda la comunidad con equidad", "medio"],
  ["Descanso y sueño", "Mantener una diferencia menor a 1 hora en el horario de despertar entre días hábiles y fines de semana", "Previene el 'jet lag social' que altera el metabolismo de la glucosa, el apetito y el estado de ánimo del lunes", "avanzado"],
  ["Descanso y sueño", "Cenar de forma liviana al menos 2 a 3 horas antes de acostarse", "Evita reflujo gastroesofágico, hipertermia digestiva nocturna y microdespertares que reducen el sueño profundo", "medio"],
  ["Descanso y sueño", "Retirar televisores y teléfonos de la cama y activar filtros o apagado de pantallas 60 minutos antes de dormir", "Evita la supresión de melatonina pineal provocada por la longitud de onda azul de las pantallas LED", "medio"],
  ["Prevención de enfermedades", "Realizar medición periódica de presión arterial en la USF o en jornadas del Centro Laboral Saludable", "Detecta precozmente la hipertensión arterial asintomática antes de que cause daño cardíaco, cerebral o renal", "medio"],
  ["Prevención de enfermedades", "Utilizar la licencia anual remunerada de la Ley N° 3803/09 (mod. Ley 6211/18) para PAP/test de VPH y mamografía", "Permite detectar lesiones cervicales premalignas y tumores mamarios en estadios iniciales altamente curables", "medio"],
  ["Prevención de enfermedades", "Ejercer los 2 días remunerados anuales de la Ley N° 6280/19 para control urológico y tamizaje colorrectal", "Reduce la mortalidad masculina y general por cáncer de próstata y de colon mediante diagnóstico oportuno", "medio"],
  ["Prevención de enfermedades", "Completar el esquema regular del Programa Ampliado de Inmunizaciones (PAI) en todas las etapas de la vida", "Sostiene la inmunidad individual y colectiva frente a enfermedades inmunoprevenibles graves", "medio"],
  ["Prevención de enfermedades", "Cepillar, voltear, tapar o desechar durante 10 minutos semanales todo recipiente que acumule agua en casa, escuela y trabajo", "Interrumpe la fase acuática del vector Aedes aegypti previniendo brotes de dengue, chikungunya y zika", "medio"],
  ["Municipio Saludable", "Dictar una ordenanza municipal de ambientes 100% libres de humo de tabaco y emisiones de vapeadores en espacios públicos", "Desnormaliza el consumo en jóvenes y protege a trabajadores y familias frente a carcinógenos del humo ajeno", "avanzado"],
  ["Municipio Saludable", "Impulsar mercados y ferias municipales directas de agricultores familiares locales", "Acorta la cadena comercial, abarata frutas y verduras frescas de estación y fortalece la soberanía alimentaria local", "medio"],
  ["Municipio Saludable", "Articular al Consejo Local de Salud, escuelas, USF y comisiones vecinales en una Sala de Situación Municipal", "Permite priorizar con datos locales y participación ciudadana las inversiones que mayor bienestar generan", "avanzado"],
  ["Municipio Saludable", "Instalar bebederos gratuitos de agua potable segura en plazas, escuelas, terminales y edificios municipales", "Promueve la hidratación saludable y reduce el consumo comunitario de bebidas azucaradas", "medio"],
  ["Centros Laborales Saludables", "Adecuar ergonómicamente sillas, altura de monitores, iluminación y herramientas según el Decreto N° 14.390/92", "Previene cervicalgias, lumbalgias, síndrome del túnel carpiano y fatiga visual ocupacional", "medio"],
  ["Centros Laborales Saludables", "Garantizar el funcionamiento digno de la Sala de Lactancia Materna y los 90 minutos diarios de la Ley N° 5508/15", "Permite sostener la lactancia materna al reintegrarse al trabajo, reduciendo infecciones del bebé y ausentismo materno", "medio"],
  ["Centros Laborales Saludables", "Activar la Comisión Interna de Prevención de Accidentes (CIPA) con recorridos preventivos y capacitación continua", "Identifica condiciones inseguras antes de que ocurran siniestros y consolida una cultura preventiva participativa", "avanzado"],
  ["Centros Laborales Saludables", "Asegurar que las tareas en ambientes calificados como insalubres no excedan las 6 horas diarias ni 36 semanales", "Disminuye el tiempo diario de exposición tóxica o riesgosa protegiendo la integridad psicofísica del trabajador", "avanzado"],
  ["Escuela Saludable", "Integrar educación nutricional práctica, cantina saludable supervisada y agua potable libre en toda la jornada escolar", "Previene el sobrepeso y la obesidad infantil y mejora la atención, memoria y rendimiento pedagógico", "medio"],
  ["Escuela Saludable", "Aplicar anualmente el Instrumento de Monitoreo del Entorno Escuela de la Guía del MSPBS con la comunidad educativa", "Mide avances objetivos en los cuatro componentes de Escuela Saludable y orienta el plan de mejora del año siguiente", "avanzado"],
  ["Familias Saludables", "Realizar acuerdos familiares participativos sobre tareas del hogar, horarios de descanso y uso responsable de pantallas", "Fomenta corresponsabilidad equitativa, armonía intrafamiliar y hábitos saludables en niños y adolescentes", "medio"],
  ["Familias Saludables", "Acudir con regularidad a los controles integrales por curso de vida en la USF aún sintiéndose sanos", "Materializa el enfoque de salud positiva: vigila crecimiento, desarrollo, factores protectores y prevención primaria", "medio"],
  ["Servicios de Salud (RIISS)", "Fortalecer la capacidad resolutiva y promocional de las USF Estándar y Ampliadas en todo el territorio nacional", "Resuelve cerca del 80% de las necesidades sanitarias cerca del domicilio y evita saturar innecesariamente hospitales de alta complejidad", "avanzado"],
  ["Servicios de Salud (RIISS)", "Incorporar consejería breve en alimentación, actividad física, cesación tabáquica y salud mental en cada consulta de la RIISS", "Cumple el Eje 5 de la Política Nacional de Promoción de la Salud reorientando los servicios hacia la producción de salud", "avanzado"],
  ["Hidratación", "Aumentar la ingesta de agua potable o tereré con agua natural y hierbas lavadas durante jornadas calurosas en el Paraguay", "Compensa las pérdidas por transpiración previniendo agotamiento por calor, litiasis renal y caída del rendimiento", "medio"],
  ["Hábitos saludables", "Evitar la automedicación con antibióticos o antiinflamatorios y consultar oportunamente en la USF", "Previene resistencia antimicrobiana, daño renal o gástrico y enmascaramiento de cuadros como el dengue", "medio"],
];

accionesSaludIntegral.forEach(([cat, accion, efecto, lvl], idx) => {
  const [d1, d2] = pickOther(accionesSaludIntegral, 2, idx);
  out.push([
    lvl,
    cat,
    `Desde el enfoque de un Ministerio de Salud orientado al bienestar, ¿qué efecto produce "${accion}"?`,
    efecto,
    d1[2],
    d2[2],
    `${accion}: ${efecto.toLowerCase()}.`,
  ]);
  const [a1, a2] = pickOther(accionesSaludIntegral, 2, idx);
  out.push([
    lvl,
    cat,
    `¿Qué intervención concreta de promoción y prevención logra este resultado: "${efecto}"?`,
    accion,
    a1[1],
    a2[1],
    `Se logra al ${accion.charAt(0).toLowerCase() + accion.slice(1)}.`,
  ]);
});

/* ============================================================================
 * 6. PREGUNTAS INTEGRADORAS AVANZADAS DE SÍNTESIS (45 preguntas únicas)
 * ============================================================================ */
const integradoras: Raw[] = [
  ["avanzado", "Promoción de la salud", "¿Cómo convergen la Política Nacional de Promoción de la Salud 2021-2030 y el Manual RIISS v19 en el concepto de 'Ministerio de Salud y no de enfermedad'?", "Articulando la acción comunitaria e intersectorial sobre entornos saludables con una red de servicios centrada en APS que promueve bienestar antes del daño", "Eliminando los niveles II, III y IV de atención hospitalaria", "Delegando la promoción de la salud exclusivamente al sector privado", "La convergencia entre entornos saludables y RIISS orientadas por APS transforma el modelo asistencial en un verdadero sistema productor de salud."],
  ["avanzado", "Centros Laborales Saludables", "¿Qué diferencia existe entre el permiso de maternidad de una madre adoptante de un bebé de 4 meses y el de un niño de 2 años según la Ley N° 5508/15?", "Corresponden 18 semanas si el niño o niña adoptado/acogido es menor de 6 meses, y 12 semanas si es mayor de 6 meses", "En ambos casos corresponden únicamente 4 semanas", "La Ley N° 5508/15 no contempla permisos por adopción ni acogimiento", "La norma gradúa el permiso asegurando siempre un período protegido de vinculación y cuidado familiar."],
  ["avanzado", "Centros Laborales Saludables", "Según el Decreto N° 7550/17 reglamentario de la Ley N° 5508/15, ¿de qué maneras puede usufructuar la trabajadora sus 90 minutos diarios de permiso de lactancia?", "En cualquier momento dentro de la jornada, dividiéndolo en dos etapas, o adelantando/postergando 45 o 90 minutos el inicio o fin de su jornada", "Únicamente los días sábados acumulados", "Solo fuera de su horario laboral sin remuneración", "La trabajadora elige la modalidad que mejor responda a las necesidades de alimentación y cuidado de su hijo o hija."],
  ["avanzado", "Centros Laborales Saludables", "Durante las 2 semanas de permiso irrenunciable por paternidad de la Ley N° 5508/15, ¿qué trámite civil de identidad del recién nacido señala expresamente la ley que debe realizar el padre?", "Inscribir al niño o niña en el Registro del Estado Civil e iniciar la gestión de la cédula de identidad ante Identificaciones", "Tramitar únicamente el registro de conducir", "No menciona ningún deber registral vinculado al derecho a la identidad", "Vincula el permiso paterno tanto al cuidado corresponsable como al derecho humano temprano a la identidad del recién nacido."],
  ["avanzado", "Centros Laborales Saludables", "En la Ley N° 6738/21 de Teletrabajo, si la modalidad se acordó después de iniciada la relación presencial, ¿cómo opera la reversibilidad?", "Cualquiera de las partes (trabajador o empleador) puede revertirla por escrito, justificando motivos y con 15 días de anticipación", "Solo el empleador puede revertirla sin aviso previo", "Es irreversible durante cinco años", "Garantiza flexibilidad bilateral y retorno ordenado a la presencialidad cuando existan motivos fundados."],
  ["avanzado", "Centros Laborales Saludables", "Según la Ley N° 6738/21 de Teletrabajo, ¿en qué plazo máximo debe informar el teletrabajador a su empleador el desperfecto, extravío o robo de un equipo provisto por la empresa?", "En un plazo no mayor de 24 horas", "Dentro de los 90 días hábiles siguientes", "Al finalizar el año calendario", "Permite dar soporte oportuno, resguardar la seguridad de la información y garantizar continuidad laboral."],
  ["avanzado", "Centros Laborales Saludables", "Si un empleador incumple la concesión de descansos legales obligatorios y vacaciones anuales previstas en la Ley N° 213/93 (Art. 387, mod. Ley N° 496/95), ¿qué sanción establece el Código?", "Multa de 10 jornales mínimos por cada trabajador afectado (duplicada en reincidencia), sin perjuicio del goce efectivo del derecho", "Únicamente una recomendación voluntaria sin sanción", "Clausura definitiva automática en la primera falta leve", "El pago de la multa no exime al empleador de otorgar efectivamente el descanso debido al trabajador."],
  ["avanzado", "Centros Laborales Saludables", "Según el Código del Trabajo paraguayo, ¿a partir de cuántos trabajadores los establecimientos industriales o comerciales deben habilitar salas maternales para hijos menores de 2 años?", "Cuando cuenten con más de 50 trabajadores de uno u otro sexo", "Recién a partir de 2.000 trabajadores", "Solo cuando el 100% del plantel sea femenino", "Notese la diferencia complementaria: salas de lactancia desde 10 mujeres (Ley 6453/19) y salas maternales/guardería con más de 50 trabajadores en general."],
  ["avanzado", "Centros Laborales Saludables", "¿Qué condición exige el Art. 56 de la Ley N° 1626/00 (modificado por Ley N° 5766/16) respecto a la Secretaría de la Función Pública para conceder beca al exterior con goce de sueldo?", "Contar con dictamen vinculante previo sobre la pertinencia y afinidad de la especialización con las funciones u objetivos institucionales", "No requiere ningún dictamen ni relación con las funciones públicas", "Solo aplica a cursos recreativos menores de una semana", "Asegura que la inversión pública en posgrados fortalezca directamente las capacidades técnicas del Estado."],
  ["avanzado", "Tabaco y alcohol", "En la Ley N° 825/96 (Art. 1°), ¿qué productos quedan comprendidos explícitamente bajo la denominación de 'derivados del tabaco'?", "Picadura para pipa, cigarrillos con o sin filtro y cigarros, extendiéndose en las políticas sanitarias actuales la protección frente a emisiones de vapeadores", "Únicamente hojas crudas sin combustión", "Solamente cigarrillos importados sin filtro", "Ninguna forma de humo o aerosol de tabaco/nicotina es inocua en ambientes cerrados de trabajo o convivencia."],
  ["medio", "Tabaco y alcohol", "¿En qué año ratificó la República del Paraguay el Convenio Marco de la OMS para el Control del Tabaco (Ley N° 2969/06)?", "En el año 2006", "En el año 1975", "En el año 2023", "La Ley N° 2969/06 incorporó al ordenamiento nacional el primer tratado mundial de salud pública auspiciado por la OMS."],
  ["avanzado", "Municipio Saludable", "En la Guía para la Generación y Gestión de Entornos Saludables del MSPBS, ¿por qué se incluye primero una 'Carta de Interés' antes de la 'Carta Compromiso'?", "Porque la Carta de Interés expresa formalmente la solicitud del municipio, escuela o centro laboral de iniciar el acompañamiento técnico de la DGPS/región sanitaria", "Porque reemplaza al Plan de Acción Participativo", "Porque exonera de conformar el Grupo Conductor", "Ordena institucionalmente el ingreso del entorno al proceso acompañado por los equipos de Promoción de la Salud."],
  ["avanzado", "Municipio Saludable", "Cuando un Grupo Conductor Municipal construye indicadores de promoción de la salud para su Plan Local, ¿qué diferencia a un 'indicador de proceso' de un 'indicador de resultado'?", "El de proceso mide actividades ejecutadas (ej. talleres o ciclovías habilitadas); el de resultado mide cambios logrados en conductas, entornos o salud poblacional", "Son exactamente idénticos y miden solo presupuesto gastado", "Los indicadores de resultado se miden antes de iniciar el diagnóstico", "Combinar indicadores de estructura, proceso, resultado e impacto permite una evaluación participativa rigurosa."],
  ["medio", "Municipio Saludable", "¿Cómo aporta una ordenanza municipal de tenencia responsable de animales, vacunación antirrábica y control de vectores al concepto 'Una Salud' (One Health) promovido por el MSPBS?", "Reconoce la interdependencia entre salud humana, salud animal y salud ambiental para prevenir zoonosis como rabia y leishmaniasis en el municipio", "Desvincula la salud animal de la salud pública", "Traslada la vacunación humana a clínicas veterinarias", "El enfoque 'Una Salud' es transversal en la gestión ambiental y sanitaria de un Municipio Saludable."],
  ["avanzado", "Escuela Saludable", "¿Cómo se articulan la estrategia Escuela Saludable de la DGPS, la Ley N° 5283/14 de Cantinas Saludables y los programas de Alimentación Escolar en Paraguay?", "Convergen para asegurar que todo alimento ofrecido o vendido en la escuela sea nutritivo e inocuo, acompañado de educación alimentaria y entorno activo", "Operan con criterios opuestos entre cantina y comedor escolar", "Permiten vender bebidas energizantes si hay almuerzo escolar", "La coherencia del entorno alimentario escolar evita contradicciones entre lo que se enseña en clase y lo que se ofrece en el recreo."],
  ["medio", "Escuela Saludable", "En una Escuela Saludable, ¿por qué la participación estudiantil real (consejos de grado, brigadas de salud y ambiente, pares promotores) es más efectiva que las charlas meramente expositivas?", "Porque convierte a niños, niñas y adolescentes en protagonistas activos que co-diseñan soluciones y sostienen hábitos entre pares y en sus casas", "Porque exime a los docentes de toda responsabilidad educativa", "Porque reduce el horario de clases a la mitad", "El protagonismo juvenil desarrolla liderazgo, autoeficacia y ciudadanía saludable."],
  ["avanzado", "Familias Saludables", "¿De qué manera una Familia Saludable contribuye a la prevención primaria de las Enfermedades No Transmisibles desde la primera infancia?", "Modelando lactancia materna, cocina casera con frutas y verduras, agua como bebida habitual, juego activo diario, sueño suficiente, hogar libre de humo y buen trato", "Administrando suplementos farmacológicos sin receta a niños sanos", "Imponiendo dietas restrictivas de adulto a menores de 5 años", "Los hábitos aprendidos afectivamente en el hogar durante la niñez tienden a perdurar toda la vida."],
  ["medio", "Familias Saludables", "En el criterio 'd' de Familias Saludables (vivienda libre de riesgos), ¿por qué cocinar con buena ventilación o tecnologías limpias en lugar de humo de leña/carbón encerrado es prioritario?", "Porque la contaminación del aire intradomiciliario causa neumonías infantiles, EPOC, asma, cardiopatías y cáncer pulmonar", "Porque el humo de leña esteriliza los alvéolos pulmonares", "Porque solo afecta el color de las paredes sin impacto respiratorio", "Mejorar fogones y ventilar cocinas protege especialmente a mujeres, niños pequeños y adultos mayores."],
  ["avanzado", "Servicios de Salud (RIISS)", "En el Manual de Organización de las RIISS v19, ¿por qué una población urbana que acude directamente a urgencias de un Hospital Regional por cuadros leves debilita el funcionamiento de la red?", "Porque saltea la puerta de entrada (USF/Primer Nivel), pierde seguimiento longitudinal integral y sobrecarga servicios diseñados para alta complejidad", "Porque los Hospitales Regionales pertenecen al Primer Nivel", "Porque las USF solo atienden en zonas fronterizas", "Fortalecer horarios, acceso y confianza en las USF y CAES ordena la demanda y mejora la calidad en todos los niveles."],
  ["avanzado", "Servicios de Salud (RIISS)", "¿Qué significa que las RIISS del MSPBS brinden una atención 'integral' e 'integrada'?", "'Integral' abarca promoción, prevención, curación, rehabilitación y paliación biopsicosocial; 'integrada' coordina sin fisuras todos los niveles y establecimientos de la red", "Ambas palabras significan exactamente atención quirúrgica exclusiva", "'Integrada' significa cobrar aranceles unificados", "La doble condición —integrada e integral— da nombre a las RIISS del Paraguay."],
  ["medio", "Servicios de Salud (RIISS)", "Dentro de la Cartera de Servicios del Primer Nivel en las RIISS, ¿qué rol cumple el control prenatal precoz, periódico e integral en la USF?", "Promueve nutrición, suplementación con hierro/ácido fólico, vacunas, salud bucal, lactancia, preparación familiar y detección temprana de riesgos materno-fetales", "Solo sirve para emitir el certificado de nacimiento después del parto", "Se inicia recién en el noveno mes de gestación", "Captar a la gestante en el primer trimestre y acompañarla con su pareja/familia reduce drásticamente la morbimortalidad materna y neonatal."],
  ["avanzado", "Prevención de enfermedades", "En Paraguay, ¿con qué iniciativa regional de OPS se alinea el primer nivel de las RIISS para eliminar la transmisión maternoinfantil de VIH, sífilis, hepatitis B y enfermedad de Chagas?", "Con la iniciativa ETMI-Plus (Eliminación de la Transmisión Maternoinfantil)", "Con el protocolo MPOWER de tabaco", "Con la estrategia SAFER de alcohol", "Mediante tamizaje universal en el control prenatal, tratamiento oportuno y seguimiento del recién nacido en la red."],
  ["avanzado", "Prevención de enfermedades", "¿Qué es la iniciativa HEARTS en las Américas implementada en establecimientos de Atención Primaria y RIISS del MSPBS?", "Un modelo estandarizado para mejorar la prevención y el control de la hipertensión arterial, la diabetes y el riesgo cardiovascular en el primer nivel", "Un programa exclusivo de trasplante cardíaco pediátrico", "Una campaña temporal de donación de sangre", "Combina consejería en estilos de vida saludables, medición precisa de presión arterial, protocolos clínicos simples y trabajo en equipo en las USF."],
  ["medio", "Alimentación", "¿Por qué una persona que consume diariamente frutas enteras (naranja, mamón, guayaba, manzana) tiene menor riesgo de diabetes tipo 2 que quien bebe jugos azucarados?", "Porque la matriz celular intacta de fibra de la fruta entera exige masticación, genera saciedad real y libera sus azúcares de forma lenta y gradual", "Porque las frutas enteras carecen por completo de carbohidratos", "Porque exprimir la fruta duplica su contenido de proteínas", "La Guías Alimentarias recomiendan siempre priorizar la fruta fresca entera y lavada."],
  ["avanzado", "Salud mental", "Según el modelo de la Red de Salud Mental y Adicciones en el marco de las RIISS Paraguay, ¿qué dispositivo del Nivel II/III brinda tratamiento intensivo diurno sin desarraigar a la persona de su familia y comunidad?", "El Hospital Día de Salud Mental y Adicciones", "El aislamiento asilar permanente", "El puesto aduanero sanitario", "Permite intervenciones terapéuticas interdisciplinarias intensivas manteniendo los vínculos familiares y comunitarios."],
];

out.push(...integradoras);

export const bank9: Raw[] = out;

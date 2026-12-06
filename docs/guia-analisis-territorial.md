# Análisis Territorial y Modelación Sistémica Urbana para Regiones

![Modelo de Ocupación Territorial — POT de Bogotá (Decreto 555 de 2021)](../assets/pot-bogota-decreto-555-2021.jpg)

---

## 1. El Sistema Urbano como Construcción Sociotécnica: Fundamentos Epistemológicos

La ingeniería civil tradicional ha abordado históricamente el desarrollo urbano desde una perspectiva mecanicista y fragmentada, concibiendo la infraestructura como un conjunto de artefactos físicos independientes diseñados para resolver problemas operativos puntuales. Sin embargo, las dinámicas urbanas contemporáneas demuestran que las ciudades son **sistemas sociotécnicos complejos y adaptativos**. En estos sistemas interactúan elementos de naturaleza heterogénea: estructuras biofísicas, redes físicas de infraestructura, actores sociales intencionados y conjuntos de reglas normativas que gobiernan el comportamiento individual y colectivo.

Para llevar a cabo un análisis riguroso del territorio en el marco de la ingeniería de sistemas urbanos, el estudiante debe dominar la distinción ontológica fundamental entre el **sistema real** y los **modelos diseñados** para su gestión:

- **El Sistema Real (La Ciudad como Sistema Sociotécnico):** Constituye la entidad biológica, física, social e institucional en constante evolución. Siguiendo el enfoque del paradigma de innovación multinivel expuesto por **Frank Geels** y **René Kemp**, la ciudad opera como un entramado donde la tecnología, la ciencia, las regulaciones, las prácticas de los usuarios y las redes culturales se co-estructuran mutuamente. A nivel micro, los habitantes no actúan de manera pasiva ni puramente económica; como plantea **Kurt Dopfer** a través de la ontología evolutiva del *Homo sapiens oeconomicus*, los individuos son creadores y usuarios de reglas que adaptan sus patrones de acción para satisfacer necesidades humanas fundamentales dentro de su entorno material e inmaterial.
- **El Modelo Diseñado (Artefactos de Representación e Intervención):** Corresponde a toda abstracción formal, representación matemática, esquema conceptual o instrumento regulatorio construido deliberadamente para diagnosticar, predecir o intervenir el sistema. Como argumentan **Russell Ackoff** y **Peter Kroes** en el ámbito de la filosofía del diseño en ingeniería, los modelos no son la realidad misma, sino construcciones simbólicas diseñadas con un propósito específico. En el contexto urbano, tanto un modelo de simulación hidráulica bidimensional como un estatuto de zonificación de un Plan de Ordenamiento Territorial (POT) o un Decreto Reglamentario son modelos deliberadamente diseñados para condicionar y orientar la conducta del sistema real.

La patología central que enfrenta la planificación urbana en Colombia surge del **desacople o disparidad (*mismatch*)** entre la simplicidad de los modelos diseñados y la complejidad del sistema real. Cuando se pretenden imponer modelos deterministas y rígidos —como un plan de usos del suelo que desconoce la lógica de autoconstrucción o la variabilidad hidrológica regional—, el sistema social adaptativo responde generando patrones emergentes no deseados: asentamientos informales en zonas de alta amenaza, congestión vehicular recurrente o degradación de rondas hídricas.

---

## 2. Marco Normativo e Instrumentos de Planificación Local en Colombia

El análisis territorial descentralizado exige que el estudiante reconozca la jerarquía y articulación de los instrumentos legales y técnicos que rigen la planificación del suelo y del agua en Colombia. La legislación nacional establece un principio de ordenamiento de superior jerarquía donde las disposiciones ambientales de escala regional condicionan de forma obligatoria las decisiones municipales.

### 2.1. Estructura Jerárquica del Ordenamiento Territorial

El ordenamiento territorial en Colombia se organiza en cascada, de mayor a menor jerarquía normativa, estructurándose en tres niveles fundamentales:

1. **Nivel Regional y Ambiental (Determinantes de Superior Jerarquía):** Representado por los Planes de Ordenación y Manejo de Cuencas Hidrográficas (**POMCA**), reglamentados por el Decreto 1076 de 2015 y la Ley 388 de 1997 (Artículo 10), elaborados por las Corporaciones Autónomas Regionales (**CAR**) a escala **1:25.000**.
2. **Nivel Municipal (Planes de Ordenamiento Territorial):** Representado por los **POT**, **PBOT** o **EOT** elaborados por los municipios en cumplimiento de la Ley 388 de 1997 y los Decretos 1077 de 2015 y 1232 de 2020, donde se define la clasificación del suelo (urbano, rural, de expansión urbana y de protección) y la Estructura Ecológica Principal municipal.
3. **Nivel Operativo y Detallado (Estudios Específicos de Riesgo):** Desarrollados a escala **1:5.000** o **1:2.000** conforme al Decreto 1077 de 2015 (compilatorio del Decreto 1807 de 2014) para determinar la mitigabilidad del riesgo y habilitar licencias de urbanismo o ejecutar obras de ingeniería.

```mermaid
flowchart TD
    A["Nivel Regional y Ambiental<br/>POMCA — Decreto 1076/2015, Ley 388/1997 Art. 10<br/>CAR · Escala 1:25.000"] --> B["Nivel Municipal<br/>POT / PBOT / EOT — Ley 388/1997, Decretos 1077/2015 y 1232/2020<br/>Alcaldías · Clasificación del Suelo y EEP"]
    B --> C["Nivel Operativo y Detallado<br/>Estudios Específicos de Riesgo — Decreto 1077/2015 (1807/2014)<br/>Escala 1:5.000 o 1:2.000 · Mitigabilidad y Licencias"]
```

### 2.2. El Plan de Ordenación y Manejo de Cuencas Hidrográficas (POMCA)

Compilado en el Decreto Único Reglamentario del Sector Ambiente (Decreto 1076 de 2015, originado en el Decreto 1640 de 2012), el POMCA es el instrumento mediante el cual la Corporación Autónoma Regional (CAR) correspondiente planifica el uso coordinado del suelo, el agua, la flora y la fauna en la unidad hidrográfica.

De conformidad con el artículo 10 de la Ley 388 de 1997, el POMCA constituye una **determinante ambiental de superior jerarquía** y es de obligatorio cumplimiento para los municipios al momento de formular, revisar o actualizar sus Planes de Ordenamiento Territorial. Los tres componentes del POMCA que vinculan normativamente al municipio de manera inmediata son:

- **La Zonificación Ambiental:** Define las áreas de conservación y protección ambiental frente a las áreas de uso múltiple a escala regional (habitualmente 1:25.000).
- **El Componente Programático:** Establece los proyectos estratégicos de restauración, conservación y saneamiento ambiental del recurso hídrico.
- **El Componente de Gestión del Riesgo:** Delimita las zonas de amenaza alta por movimientos en masa, inundaciones y avenidas torrenciales a nivel de cuenca.

Como aclaran las orientaciones del Ministerio de Ambiente y Desarrollo Sostenible, la zonificación ambiental del POMCA no define directamente los suelos de protección municipal ni reglamenta los usos prediales urbanos, sino que establece las determinantes y limitantes ambientales sobre las cuales el municipio debe reglamentar los usos del suelo en su POT.

### 2.3. El Plan de Ordenamiento Territorial Municipal (POT / PBOT / EOT)

Regido por la Ley 388 de 1997 y el Decreto 1077 de 2015 (modificado por el Decreto 1232 de 2020), el Plan de Ordenamiento Territorial es el instrumento básico mediante el cual los municipios reglamentan el uso, ocupación y transformación del suelo. La categoría del instrumento se clasifica según el rango poblacional del municipio:

| Instrumento | Rango poblacional del municipio |
| :--- | :--- |
| **Plan de Ordenamiento Territorial (POT)** | Población superior a 100.000 habitantes |
| **Plan Básico de Ordenamiento Territorial (PBOT)** | Población entre 30.001 y 100.000 habitantes |
| **Esquema de Ordenamiento Territorial (EOT)** | Población inferior a 30.000 habitantes |

> **Caso de referencia:** El POT de Bogotá (**Decreto 555 de 2021**), ilustrado al inicio de esta guía, plantea un **Modelo de Ocupación Territorial (MOT) multiescalar** que articula la integración regional, distrital y local con una red de movilidad descarbonizada y activa y la territorialización del Sistema del Cuidado, sustentado en 6 retos estratégicos, 11 políticas de largo plazo y 37.909 aportes ciudadanos.

### 2.4. Transición de Escalas en la Gestión del Riesgo

Uno de los desacoples técnicos y normativos más frecuentes en la ingeniería territorial surge de la transición de escalas cartográficas entre el POMCA y el POT.

La evaluación del riesgo en el POMCA se realiza a escala regional (**1:25.000**). Por ende, las zonas delimitadas como de alta amenaza en el POMCA deben ser incorporadas por el municipio en su POT bajo la categoría de uso condicionado como áreas en condición de amenaza o en condición de riesgo. Sin embargo, para autorizar actuaciones urbanísticas o licencias de construcción, el municipio está obligado, conforme al Decreto 1077 de 2015 (compilador del Decreto 1807 de 2014), a adelantar **estudios detallados de riesgo a escala 1:5.000 o 1:2.000**. Estos estudios evalúan cuantitativamente la vulnerabilidad y la amenaza para calificar el riesgo como **mitigable** o **no mitigable**, determinando si el área debe ser declarada suelo de protección o si puede ser desarrollada mediante obras de mitigación de ingeniería civil.

---

## 3. Proyecto Práctico: 4 Fases de Ejecución Remota

Es posible seleccionar un municipio o un área de influencia y ejecutar las siguientes cuatro fases metodológicas:

### Fase 1: Delimitación del Territorio y Recopilación de Información Primaria y Secundaria

Caracterizar la zona de estudio con información técnica y legal disponible en las instituciones locales y regionales:

- **Paso 1.1:** Seleccionar el municipio objetivo e identificar la cuenca hidrográfica a la que pertenece, precisando la Corporación Autónoma Regional (CAR) con jurisdicción ambiental en la zona (por ejemplo, CAR Cundinamarca, Corantioquia, CVC, Cortolima, Corpocesar, etc.).
- **Paso 1.2:** Consultar y descargar los documentos oficiales del instrumento de ordenamiento territorial municipal (POT, PBOT o EOT vigente) en la Secretaría de Planeación o portal oficial de la Alcaldía.
- **Paso 1.3:** Identificar el estado del POMCA correspondiente en la plataforma de la CAR respectiva, extrayendo la cartografía de zonificación ambiental y la delimitación de amenazas naturales.
- **Paso 1.4:** Recopilar estudios sectoriales complementarios, tales como Planes Maestros de Acueducto y Alcantarillado, Planes de Movilidad o diagnósticos del Consejo Municipal para la Gestión del Riesgo de Desastres.

### Fase 2: Caracterización y Diagnóstico de los 4 Subsistemas Urbanos

Organizar el diagnóstico territorial evaluando las características del sistema real en relación con cuatro subsistemas interconectados:

1. **Subsistema Físico-Ecológico e Hídrico:** Delimitación de cuencas y microcuencas, fuentes superficiales y subterráneas, rondas hídricas, zonas de recarga de acuíferos y ecosistemas de la Estructura Ecológica Principal.
2. **Subsistema Físico-Construido y Uso del Suelo:** Evaluación de las clases de suelo (urbano, expansión urbana, rural, suburbano y de protección), densidades urbanísticas, índices de construibilidad, usos del suelo e identificación de polígonos de desarrollo informal.
3. **Subsistema de Movilidad e Infraestructura:** Análisis de la jerarquía vial (arterial, colectora, local), sistemas de transporte público, nodos logísticos y cobertura de redes de servicios públicos domiciliarios.
4. **Subsistema Social, Institucional y de Gobernanza:** Mapeo de la población, índices de vulnerabilidad socioeconómica, organizaciones comunitarias, actores gremiales y capacidad institucional de las entidades locales.

### Fase 3: Mapeo de Modelos Diseñados y Diagnóstico de Desacoples (*Mismatch*)

Analizar las herramientas cuantitativas, numéricas o regulatorias que se aplican actualmente en el municipio para gestionar cada subsistema, identificando las fallas causadas por la disparidad entre modelo y sistema real:

- **Evaluación del Subsistema Hídrico:** Verificar si el municipio utiliza modelos de simulación hidráulica (como HEC-RAS o SWMM) para acotar rondas o si depende únicamente del mapa general 1:25.000 del POMCA. Evaluar si las rondas normativas ignoran la presencia de barrios consolidados.
- **Evaluación del Subsistema de Movilidad:** Determinar si la infraestructura vial responde a modelos formales de asignación de tráfico y matrices origen-destino o si se ha desarrollado mediante trazados empíricos que saturan la red.
- **Evaluación del Suelo y Riesgo:** Identificar predios donde la zonificación ambiental del POMCA no se encuentra armonizada con el POT municipal, o donde la falta de presupuesto local para financiar estudios detallados (1:2.000) paraliza el desarrollo legal y fomenta la ocupación informal de zonas de amenaza.

### Fase 4: Modelación Sistémica Integrada y Propuesta de Solución

Integrar los diagnósticos sectoriales mediante herramientas cualitativas y participativas de pensamiento sistémico:

- **Construcción de Diagramas de Bucle Causal (CLD):** Siguiendo las metodologías de dinámica de sistemas desarrolladas por **Daniel Kim**, **Jan Adamowski** e **Irène Pluchinotta**, el estudiante diagramará las interacciones entre las variables de los cuatro subsistemas, identificando bucles de realimentación reforzadores ($R$) y balanceadores ($B$).
- **Mapeo de Actores y Espacio de Interacción:** Aplicando el marco de modelación participativa (*Modelling with Stakeholders*) propuesto por **Alexey Voinov** y **François Bousquet**, el estudiante categorizará a los actores clave (comunidad, CAR, Alcaldía, constructores) en una matriz de poder e interés, definiendo los puntos de palanca (*leverage points*) para la gobernanza del territorio.

---

## 4. Matriz de Integración: Subsistemas, Modelos e Instrumentos en el Territorio

Para sistematizar los hallazgos del trabajo de campo regional, los estudiantes deberán diligenciar la siguiente matriz analítica adaptada a las condiciones específicas de su municipio:

| Subsistema Urbano | Modelo Diseñado Aplicado | Instrumento Legal / Normativo | Fuente de Datos / Escala | Desacople Sistémico Detectado (*Mismatch*) |
| :--- | :--- | :--- | :--- | :--- |
| **Físico-Hídrico** | Modelos hidráulicos unidimensionales o bidimensionales (HEC-RAS, SWMM, Iber). | POMCA (Decreto 1076/15) / Acotamiento de rondas hídricas. | CAR regional / Cartografía 1:25.000. | La mancha de inundación modelada para un periodo de retorno de 100 años abarca barrios construidos legalmente en la década de 1990. |
| **Uso del Suelo y Riesgo** | Modelos de estabilidad de taludes (GeoStudio), matrices de susceptibilidad o Autómatas Celulares. | POT / PBOT / EOT (Ley 388/97) y Decreto 1077/15. | Secretaría de Planeación municipal / Cartografía 1:5.000 o 1:2.000. | El POMCA clasifica una zona como amenaza alta, pero el municipio carece de recursos para financiar los estudios detallados (1:2.000) requeridos para definir si el riesgo es mitigable. |
| **Movilidad e Infraestructura** | Matrices Origen-Destino, modelos de micro/macrosimulación de tráfico (VISSIM, TransCAD). | Plan Maestro de Movilidad / Componente Urbano del POT. | Secretaría de Tránsito municipal / Aforos viales locales. | Las vías diseñadas según modelos de flujo vehicular no contemplaron el crecimiento de transporte informal ni el ancho efectivo de aceras para peatones. |
| **Gobernanza y Social** | Diagramas de Bucle Causal (CLD), Modelos Basados en Agentes (ABM) o Matrices de Actores. | Acuerdos Municipales de adopción del POT / Consejos de Cuenca. | Talleres comunitarios / Plan de Desarrollo Municipal. | Las normas urbanísticas se diseñaron sin participación de la comunidad local, generando rechazo social e incumplimiento sistemático de las reglas de edificación. |

---

## 5. Metodología para la Construcción de Diagramas de Bucle Causal (CLD) Locales

El Diagrama de Bucle Causal (*Causal Loop Diagram*, CLD) es la herramienta analítica central del proyecto. Permite visibilizar cómo las acciones dentro de un subsistema generan consecuencias no lineales e imprevistas en los demás subsistemas.

### 5.1. Reglas de Sintaxis y Construcción

- **Identificación de Variables:** Deben ser magnitudes o conceptos que puedan aumentar o disminuir (por ejemplo: *Superficie de Suelo Impermeable*, *Volumen de Escorrentía Superficial*, *Capacidad Hidráulica del Cauce*, *Inversión Municipal en Mitigación*).
- **Asignación de Polaridades Causales:**
  - Una flecha con signo positivo (`+`) indica que un incremento en la variable causante produce un incremento en la variable afectada (o una disminución produce una disminución).
  - Una flecha con signo negativo (`-`) indica una relación inversa: un incremento en la variable causante produce una disminución en la variable afectada.
- **Identificación de Bucles de Realimentación:**
  - **Bucle Reforzador ($R$):** Contiene un número par de relaciones negativas (o únicamente relaciones positivas). Amplifica las desviaciones generando crecimiento o colapso exponencial.
  - **Bucle Balanceador ($B$):** Contiene un número impar de relaciones negativas. Actúa como un mecanismo autorregulador o de búsqueda de equilibrio.

### 5.2. Ejemplo Aplicado: El Ciclo de Impermeabilización y Riesgo Hídrico Urbano

En la narrativa sistémica de este bucle, a medida que aumenta el **Crecimiento del Suelo Urbano**, se incrementa el **Área de Impermeabilización**, lo que eleva el **Caudal Pico de Escorrentía** durante eventos lluviosos. Esto genera una **Superación de la Capacidad del Cauce** e incrementa la **Frecuencia de Inundaciones Urbanas**. La respuesta tradicional de la ingeniería civil (modelo mecanicista) consiste en aumentar la **Inversión en Canalizaciones Físicas** para acelerar el tránsito del agua. Sin embargo, acelerar el flujo transfiere el pico de creciente aguas abajo, exacerbando las inundaciones en municipios colindantes de la misma cuenca.

```mermaid
flowchart LR
    A["Crecimiento del Suelo Urbano"] -->|+| B["Área de Impermeabilización"]
    B -->|+| C["Caudal Pico de Escorrentía"]
    C -->|+| D["Superación de Capacidad del Cauce"]
    D -->|+| E["Frecuencia de Inundaciones Locales"]
    E -->|+| F["Inversión en Canalizaciones Rígidas"]
    F -->|-| E
    F -->|+| G["Velocidad de Tránsito del Flujo"]
    G -->|+| H["Inundaciones Aguas Abajo (Cuenca)"]
    B -->|+| I["Pérdida de Recarga Hídrica"]
```

---

## 6. Propuestas de Modelos para Simulación

Para trascender el diagnóstico estático y permitir a los estudiantes experimentar con las consecuencias dinámicas de las decisiones de ordenamiento territorial, se proponen dos familias complementarias de simulación —ambas implementadas de forma interactiva en la plataforma web [`index.html`](../index.html)—: una centrada en **modelos agregados/centralizados de conflicto y compromisos** y otra orientada a **simulación compleja de sistemas adaptativos**.

### 6.1. Modelos Centralizados: Principio de *Trade-off* (Peter Kroes) y Desacople por Conflicto (Russell Ackoff)

Desde la filosofía del diseño en ingeniería de **Peter Kroes**, todo artefacto sociotécnico —y un POT o una red de infraestructura lo son— posee una **naturaleza dual**: por un lado, una estructura física/normativa sujeta a leyes causales y restricciones presupuestales; por otro, una función intencional definida por múltiples actores. Dado que los requisitos funcionales suelen ser incompatibles entre sí (por ejemplo, maximizar la edificabilidad del suelo frente a preservar la permeabilidad hídrica, o maximizar la velocidad vehicular frente a garantizar seguridad peatonal), el diseño centralizado enfrenta inevitablemente **compromisos estructurales (*trade-offs*)**.

A su vez, **Russell Ackoff** distingue entre problemas estructurados (susceptibles de optimización matemática aislada) y **sistemas de problemas o *messes***, propios del territorio urbano. Cuando un planificador centralizado formula un modelo cerrado asumiendo control total y consenso homogéneo, se produce un **desacople por conflicto (*mismatch*)**:

1. **Trade-off de Frontera Técnica (Kroes):** Optimizar un subsistema de forma aislada (p. ej., canalizar un cauce para ampliar suelo urbanizable) degrada el desempeño de otro subsistema (p. ej., dispara el caudal pico aguas abajo y destruye conectividad ecológica).
2. **Desacople Institucional y de Escala (Ackoff):** La brecha entre las reglas prescritas por el modelo diseñado (zonificación POMCA 1:25.000 o normas rígidas del POT sin estudios detallados 1:2.000) y las capacidades reales de ejecución o las necesidades de la población genera incumplimiento sistemático y ocupación informal.

#### Formulación del Simulador Centralizado (6.1)

El simulador [`index.html#sim-centralizado`](../index.html#sim-centralizado) modela un municipio a un horizonte de 12 años (vigencia de largo plazo de un POT) mediante cuatro palancas de decisión centralizada:

- **Intensidad de Densificación / Impermeabilización ($u_1$):** Presión urbanística permitida sobre el suelo.
- **Estrategia Hidráulica ($u_2$):** Proporción entre infraestructura gris/canalización rígida frente a Sistemas Urbanos de Drenaje Sostenible (SUDS) e infraestructura verde.
- **Financiación de Estudios Detallados 1:2.000 ($u_3$):** Capacidad municipal para resolver la transición de escala POMCA–POT (Decreto 1077 de 2015).
- **Participación y Gobernanza ($u_4$):** Nivel de co-diseño normativo con actores locales (Consejos de Cuenca, comunidades, gremios).

A partir de estas palancas, el modelo calcula en tiempo real:
- La **Frontera de *Trade-off* de Kroes** (Eficiencia Constructiva/Económica vs. Resiliencia Hídrica y Equidad Territorial).
- El **Índice de Desacople (*Mismatch*) de Ackoff**, desagregado en presión de informalidad, transferencia de riesgo aguas abajo y brecha de cumplimiento normativo.
- La **Trayectoria Dinámica a 12 años**, permitiendo contrastar el dominio de bucles reforzadores de degradación ($R$) frente a bucles balanceadores de resiliencia ($B$).

### 6.2. Simulación Compleja: Redes, Modelos Basados en Agentes (ABM) y Dinámica Emergente

Mientras los modelos centralizados describen relaciones agregadas y compromisos de diseño, las ciudades reales exhiben **propiedades emergentes** que no pueden deducirse de promedios municipales. Para capturar la micro-dinámica del *Homo sapiens oeconomicus* (Dopfer) y la co-evolución sociotécnica (Geels & Kemp), se emplean enfoques de **simulación compleja**:

1. **Modelos Basados en Agentes (ABM, *Agent-Based Modeling*):** Representan entidades heterogéneas y autónomas —hogares con restricciones de ingreso, desarrolladores inmobiliarios, autoridades ambientales (CAR) y planeación municipal— que toman decisiones localizadas sobre dónde asentarse, construir o ejercer control, adaptando sus reglas según las condiciones del entorno.
2. **Autómatas Celulares (CA) y Grillas Espaciales:** Modelan la transformación del uso del suelo y la respuesta hidrológica celda por celda (suelo rural, urbano formal, urbano informal, ronda hídrica, zona de amenaza alta POMCA e infraestructura verde).
3. **Teoría de Redes Urbanas (*Complex Networks*):** Permite analizar la topología de la movilidad, la conectividad de la Estructura Ecológica Principal y la accesibilidad a equipamientos sociales —como las **Manzanas del Cuidado** y la red de transporte multimodal del MOT de Bogotá—, midiendo centralidad, tiempos de viaje y vulnerabilidad ante fallas en nodos críticos.

#### Formulación del Simulador Complejo (6.2)

El simulador [`index.html#sim-complejo`](../index.html#sim-complejo) integra una **grilla espacial de cuenca**, **agentes autónomos** y una **red de nodos de movilidad y cuidado**:

- **Territorio (Autómata Celular):** Incluye un cauce principal, su ronda hídrica, zonas de amenaza alta (POMCA 1:25.000), suelo urbano consolidado y suelo de expansión.
- **Agentes:** Hogares que buscan minimizar distancia a nodos de movilidad/cuidado y costo de vivienda. Si la norma bloquea el desarrollo legal por falta de estudios 1:2.000 o encarece el suelo formal, los agentes de menores ingresos se relocalizan de manera emergente en zonas de amenaza o rondas hídricas.
- **Dinámica de Eventos Extremos:** Lluvias intensas que evalúan la escorrentía acumulada por impermeabilización aguas arriba y disparan inundaciones locales y aguas abajo.
- **Escenarios Comparables:** El estudiante puede alternar entre un **Escenario Mecanicista/Rígido** (canalización + norma cerrada) y un **Escenario Sistémico/Participativo** (infraestructura verde + estudios detallados + nodos descentralizados de cuidado y movilidad), observando en vivo cómo cambian la informalidad emergente, la exposición a inundaciones y la accesibilidad promedio en la red.

---

## Referencias Conceptuales y Normativas

- **Ackoff, R. L. (1974).** *Redesigning the Future: A Systems Approach to Societal Problems.* Wiley.
- **Dopfer, K. (2004).** The economic agent as rule maker and rule user: *Homo sapiens oeconomicus*. *Journal of Evolutionary Economics*, 14(2), 177–195.
- **Geels, F. W., & Kemp, R. (2007).** Dynamics in socio-technical systems: Typology of change processes and contrasting case studies. *Technology in Society*, 29(4), 441–455.
- **Kroes, P. (2012).** *Technical Artefacts: Creations of Mind and Matter. A Philosophy of Engineering Design.* Springer.
- **Voinov, A., & Bousquet, F. (2010).** Modelling with stakeholders. *Environmental Modelling & Software*, 25(11), 1268–1281.
- **República de Colombia:** Ley 388 de 1997; Decreto 1076 de 2015 (Sector Ambiente — POMCA); Decreto 1077 de 2015 y Decreto 1232 de 2020 (Sector Vivienda, Ciudad y Territorio — POT y gestión del riesgo); Alcaldía Mayor de Bogotá, Decreto 555 de 2021 (POT Bogotá).

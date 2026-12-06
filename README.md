# Desarrollo de infraestructura en sistemas socio-técnicos urbanos

### Construcción responsable y sostenible

[![GitHub Pages](https://img.shields.io/badge/Demo_Interactiva-GitHub_Pages-2dd4bf?style=for-the-badge)](https://alejagoguti-cpu.github.io/analisis-territorial-urbano/)
[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-38bdf8?style=for-the-badge)](LICENSE)

Plataforma web interactiva y guía metodológica para el **Análisis Territorial y la Modelación Sistémica Urbana en Colombia**, enfocada en la articulación entre el sistema sociotécnico real, la cascada normativa (**POMCA → POT/PBOT/EOT → Estudios Detallados 1:2.000**), el diagnóstico de desacoples (*mismatch*) y la simulación dinámica y compleja.

![Modelo de Ocupación Territorial — POT de Bogotá (Decreto 555 de 2021)](assets/pot-bogota-decreto-555-2021.jpg)

---

## Demo Interactiva

Una vez activado GitHub Pages, la plataforma queda disponible en:
**https://alejagoguti-cpu.github.io/analisis-territorial-urbano/**

También puedes abrir [`index.html`](index.html) directamente en cualquier navegador moderno (sin compilación ni dependencias externas).

## ¿Qué incluye la plataforma interactiva?

1. **Hero con Red Sociotécnica Animada:** Partículas interactivas (Biofísico, Infraestructura, Actores y Normativa) con respuesta al cursor y parallax al hacer scroll.
2. **Epistemología y Caso Bogotá (Decreto 555 de 2021):** Comparador interactivo *Sistema Real vs. Modelo Diseñado* (Geels & Kemp, Dopfer, Ackoff, Kroes) y visor ampliable del Modelo de Ocupación Territorial (MOT) con puntos de análisis.
3. **Cascada Normativa y Calculadora Municipal:** Explorador de la jerarquía POMCA (1:25.000) → POT/PBOT/EOT → Estudios Detallados (1:5.000 / 1:2.000) y calculadora interactiva según población municipal (Ley 388 de 1997).
4. **Proyecto Práctico en 4 Fases + Matriz de Actores:** Checklist con guardado automático en navegador y plano interactivo Poder–Interés (Voinov & Bousquet) con puntos de palanca.
5. **Matriz de Integración Interactiva:** Tabla responsiva filtrable, ordenable, buscable, editable (permite registrar hallazgos municipales propios) y exportable a **CSV**.
6. **Red Causal Animada (CLD):** Diagrama de Bucle Causal interactivo del ciclo de impermeabilización y riesgo hídrico con pulsos animados y conmutador entre enfoque mecanicista (Bucle *R*) y sistémico SUDS (Bucle *B*).
7. **Simulador 6.1 — Centralizado (*Trade-off* de Kroes y Desacople de Ackoff):** Controles de política pública a 12 años con Frontera de Pareto en vivo y trayectoria dinámica del POT.
8. **Simulador 6.2 — Complejo (ABM, Autómatas Celulares y Redes):** Simulación espacial en tiempo real de una cuenca con agentes autónomos (*Homo sapiens oeconomicus*), red de movilidad/cuidado, clic interactivo para sembrar infraestructura verde (SUDS) y eventos de lluvia extrema.

## Estructura del Repositorio

```text
analisis-territorial-urbano/
├── index.html                          # Plataforma web interactiva principal (GitHub Pages)
├── styles.css                          # Diseño responsivo, tema claro/oscuro y animaciones por scroll
├── app.js                              # Interactividad, tabla filtrable/CSV, normativa y matriz de actores
├── simulators.js                       # Motores de simulación: CLD animado, Trade-off (6.1) y ABM/Redes (6.2)
├── assets/
│   └── pot-bogota-decreto-555-2021.jpg # Infografía MOT — POT Bogotá (Decreto 555 de 2021)
├── docs/
│   └── guia-analisis-territorial.md    # Guía metodológica completa (Secciones 1 a 6 desarrolladas)
├── LICENSE
└── README.md
```

## Licencia

Distribuido bajo licencia [MIT](LICENSE) para uso académico, docente y de investigación territorial.

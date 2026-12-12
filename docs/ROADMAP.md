# Roadmap maestro
Cada iniciativa contiene una tarea de aceptación. DoD por tarea — cumplir criterio, registrar evidencia reproducible, revisar documentación, licencia y API y superar controles aplicables. Sin autorización de publicación.

## Ciclo 0 · Auditoría
- KDS-0 · P0 · revisión estática inicial
- Objetivo y alcance — Comparar seis revisiones y referentes. Trabajar en docs/AUDIT.md con kron-branding.
- Dependencias — lectura. Riesgo — Confundir propuestas con marcas.
- Prueba y criterio de aceptación — Verificar SHA y licencias.
- Evidencia — AUDIT.md.

## Ciclo 1 · Arquitectura
- KDS-1 · P0 · abierto
- Objetivo y alcance — Separar contratos y herramientas. Trabajar en ARCHITECTURE.md con kron-design-system.
- Dependencias — KDS-0. Riesgo — Acoplamiento.
- Prueba y criterio de aceptación — Abrir HTML sin runtime.
- Evidencia — [Resultados locales y pendientes del ciclo 1](VALIDATION.md).

## Ciclo 2 · Tokens
- KDS-2 · P0 · abierto
- Objetivo y alcance — Compilar alias y marcas. Trabajar en tokens/, scripts/ con design-tokens.
- Dependencias — KDS-1. Riesgo — Contraste.
- Prueba y criterio de aceptación — npm test rechaza ciclos y pares ilegibles.
- Evidencia — [Resultados locales y pendientes del ciclo 2](VALIDATION.md).

## Ciclo 3 · Fundamentos
- KDS-3 · P0 · abierto
- Objetivo y alcance — Aplicar tipografía y densidad. Trabajar en foundations/ con responsive-design.
- Dependencias — KDS-2. Riesgo — Desbordamiento.
- Prueba y criterio de aceptación — Zoom 400% y RTL.
- Evidencia — [Resultados locales y pendientes del ciclo 3](VALIDATION.md).

## Ciclo 4 · Biblioteca
- KDS-4 · P0 · abierto
- Objetivo y alcance — Cubrir átomos, moléculas y organismos. Trabajar en components/ con atomic-design.
- Dependencias — KDS-3. Riesgo — Foco perdido.
- Prueba y criterio de aceptación — axe y teclado por pieza.
- Evidencia — [Resultados locales y pendientes del ciclo 4](VALIDATION.md).

## Ciclo 5 · Plantillas
- KDS-5 · P1 · abierto
- Objetivo y alcance — Componer los 13 contextos. Trabajar en templates/, examples/ con interaction-design.
- Dependencias — KDS-4. Riesgo — Incluir dominio.
- Prueba y criterio de aceptación — E2E por flujo local.
- Evidencia — [Resultados locales y pendientes del ciclo 5](VALIDATION.md).

## Ciclo 6 · Skills
- KDS-6 · P1 · abierto
- Objetivo y alcance — Enrutar doce especialidades. Trabajar en .agents/skills/ con ui-ux-pro-max.
- Dependencias — KDS-1. Riesgo — Licencias.
- Prueba y criterio de aceptación — Validar rutas y consulta offline.
- Evidencia — [Resultados locales y pendientes del ciclo 6](VALIDATION.md).

## Ciclo 7 · Catálogo
- KDS-7 · P1 · abierto
- Objetivo y alcance — Mostrar código y variantes. Trabajar en showcase/ con kron-design-system.
- Dependencias — KDS-6. Riesgo — Desfase.
- Prueba y criterio de aceptación — Playwright por tema.
- Evidencia — [Resultados locales y pendientes del ciclo 7](VALIDATION.md).

## Ciclo 8 · Calidad
- KDS-8 · P0 · abierto
- Objetivo y alcance — Validar tres motores y accesibilidad. Trabajar en tests/, .github/ con visual-quality-assurance.
- Dependencias — KDS-7. Riesgo — Regresión.
- Prueba y criterio de aceptación — Cumplir QUALITY_GATES.
- Evidencia — [Resultados locales y pendientes del ciclo 8](VALIDATION.md).

## Ciclo 9 · Integraciones
- KDS-9 · P1 · abierto
- Objetivo y alcance — HTML, Django, React, Vue y Angular. Trabajar en examples/ con frontend-integration.
- Dependencias — KDS-8. Riesgo — CSS global.
- Prueba y criterio de aceptación — Comparar DOM de cinco renders.
- Evidencia — [Resultados locales y pendientes del ciclo 9](VALIDATION.md).

## Ciclo 10 · Pilotos
- KDS-10 · P1 · abierto
- Objetivo y alcance — Simular Code y Flow. Trabajar en docs/MIGRATION_GUIDE.md, examples/ con kron-branding.
- Dependencias — KDS-9. Riesgo — Ruptura de alias.
- Prueba y criterio de aceptación — Revertir fixtures.
- Evidencia — [Resultados locales y pendientes del ciclo 10](VALIDATION.md).

## Ciclo 11 · Distribución
- KDS-11 · P1 · abierto
- Objetivo y alcance — Preparar npm y Pages. Trabajar en package.json, .github/ con design-system-governance.
- Dependencias — KDS-10. Riesgo — Publicación prematura.
- Prueba y criterio de aceptación — Comparar dos paquetes limpios.
- Evidencia — [Resultados locales y pendientes del ciclo 11](VALIDATION.md).

## Ciclo 12 · Expansión
- KDS-12 · P1 · pendiente
- Objetivo y alcance — Revisar Docs, Learn, Shield, Plan y Forge. Trabajar en tokens/brands/ con kron-branding.
- Dependencias — KDS-11. Riesgo — Identidad incorrecta.
- Prueba y criterio de aceptación — Aprobar contraste y marca por producto.
- Evidencia — [Resultados locales y pendientes del ciclo 12](VALIDATION.md).

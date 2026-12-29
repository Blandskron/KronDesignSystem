# ADR 001 · Núcleo estático
Aceptada para la alfa. Node compila tokens y concatena capas en desarrollo. En producción basta HTML y CSS. La clase .kron delimita cada raíz independiente. Los modificadores de marca, densidad y tema se colocan en esa misma raíz. No anidar raíces. Los estilos sin capa del consumidor tienen prioridad.

ADR 002 · Distribución
Versionar fuentes, lockfile, ejemplos y pruebas. Generar dist, site y fixtures renderizados en cada compilación para evitar la deriva de copias detectada en Flow. Agrupar fundamentos en base.css y componentes por nivel hasta justificar subdivisiones. Temas y assets son salidas del compilador. No hay adaptadores de runtime. examples prueba integración, sin afirmar soporte nativo. Los frameworks solo intervienen en fixtures.

ADR 003 · Interacción
Preferir button, input, dialog, details y eventos DOM. Conservar control de estado, i18n y datos en el host. Para un nuevo elemento personalizado exigir una necesidad de encapsulación y una alternativa sin JavaScript.

ADR 004 · Contratos
Aplicada en la 0.2.0. Cada componente tiene una ficha en components/contracts.mjs con sus clases, opciones, ejemplo y errores frecuentes. De ahí se generan el catálogo escrito, dist/contracts.json y dist/llms.txt. npm test falla si el CSS y las fichas no coinciden.

ADR 005 · Guía para agentes
Aplicada en la 0.2.0. El paquete lleva un solo skill de consumo en skills y un comando que lo copia al proyecto. Los skills de .agents son para mantener este repositorio y no se publican. Las mediciones están en evals.

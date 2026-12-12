# Integración local

Copia dist completo y enlaza kron.css. Para reducir tamaño combina core.css y brands/kroncode.css. Con empaquetador importa @blandskron/design-system/core.css y la hoja de marca. En Django usa {% static 'kds/kron.css' %} tras cargar static. En React usa className. Angular y Vue consumen clases globales. Revisa examples/frameworks.js y consumer.html. Ejecuta npm run fixtures y abre examples/rendered.html. Ese bundle de prueba incluye compiladores y se excluye de producción. WebViews y plataformas nativas siguen sin verificar.

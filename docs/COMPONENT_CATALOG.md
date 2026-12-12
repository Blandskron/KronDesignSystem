# Contratos de la alfa
En showcase/index.html cada ficha incluye ejemplo copiable. Todas las piezas requieren raíz .kron. Usa la densidad global para controles y el tamaño intrínseco para contenido. Prueba cada interacción en ambos temas y revisa foco, nombre accesible y reflujo a 320 px. Los elementos sin acción no emiten eventos KDS. Los ejemplos de botones muestran presentación, cada host conecta su efecto. Pruebas automatizadas parciales en tests/catalog.spec.js.

| Ficha | Anatomía y variantes | Comportamiento y prueba manual | Tokens --kron-* | Antipatrón |
|---|---|---|---|---|
|Botones|button con texto, primaria, secundaria o sutil|click por Enter o Espacio. disabled impide acción, aria-busy anuncia espera|button-bg, button-text, button-radius|No uses enlaces para guardar|
|Controles|label con input checkbox, radio o switch|change con Espacio, flechas entre radios con el mismo name|brand-foreground|No simules controles con div|
|Identidad|avatar con iniciales, badge, enlace y separador|Enter sigue href, decoraciones fuera del tabulador|brand-subtle, divider|No expreses estado solo por tono|
|Carga|status con spinner o skeleton decorativo|Actualiza texto sin mover foco. Detén animación con movimiento reducido|surface|Evita esperas sin mensaje|
|Formulario|label envolvente y control de texto, búsqueda o select|input al editar, change al confirmar, Tab avanza. Vincula errores por aria-describedby|field-gap, field-border|No sustituyas etiqueta por placeholder|
|Mensajes|alerta con texto y details con summary|toggle por Enter o Espacio. Usa role alert solo para urgencias dinámicas|warning, info, error, success|No ocultes la solución en un tooltip|
|Navegación|nav con nombre, enlaces y aria-current|Tab cambia de enlace, Enter navega|brand-selected|No repitas la ubicación actual|
|Tarjeta|article, título y enlace opcional|Solo enfoca la acción, click o Enter para seguirla|divider, radius|Evita enlaces anidados|
|Tabla|table con caption y th|Lectura por celdas del lector, sin eventos propios|surface, divider|No añadas roles de grid sin gestionar flechas|
|Diálogo|dialog etiquetado, disparador y form method dialog|showModal, Escape dispara cancel y cierre emite close. Verifica retorno de foco. Para navegadores sin commandfor conecta showModal en click|raised, control|Nunca abras solo con atributo open para simular modalidad|
|Herramientas|header con acciones identificadas|Tab recorre acciones, Enter activa enlaces|space-4, divider|No uses role toolbar sin navegación por flechas|
|Pestañas|data-k-tabs con nav y secciones enlazadas|Flechas, Inicio, Fin y Espacio. Sin script conserva anclas|brand-selected|No repetir IDs|
|Ayuda contextual|data-k-tip, enlace y tooltip descrito|Foco o puntero muestran ayuda. Escape la oculta|brand-foreground|No incluir controles dentro de la ayuda|
|Filtros|fieldset y etiquetas con checkbox|Espacio alterna, change notifica|brand-subtle|No sustituir por texto sin control|
|Ruta y paginación|nav con nombre y enlaces|Tab y Enter. aria-current marca ubicación|brand-selected|Evitar varios actuales por navegación|
|Paleta de comandos|data-k-commands con buscador, enlaces y output|input filtra y anuncia cantidad. Tab y Enter activan resultados|field-border|No interpolar HTML del usuario|

Para pestañas, ayuda y comandos incluye dist/interactions.js con defer una vez, tras definir el marcado estático. Sin script quedan visibles enlaces y contenido. Consulta tests/interactions.spec.js.

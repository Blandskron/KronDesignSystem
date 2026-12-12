# Contrato de tokens

Edita tokens/primitives/base.json para escalas, semantic/themes.json para roles y components/controls.json para alias {nombre}. El registro de marcas aporta la cuarta capa. La sintaxis de alias está inspirada en DTCG. El JSON resuelto es un perfil propio, sin conformidad DTCG declarada.

npm run build genera dist/tokens.json, tokens.js con export default, tokens.d.ts, tokens.scss con referencias CSS y hojas independientes. Los números son adimensionales, las dimensiones conservan unidades. Los colores se expresan en sRGB hexadecimal. Scripts/tokens.mjs comprueba claves entre grupos, tipos, grafo y contraste. El texto terciario se reserva para bg. Los divisores son decorativos. Usa control para contornos y foreground sobre selected. Para gráficos acompaña series con rótulos y patrones.

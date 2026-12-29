// Tareas equivalentes para todas las condiciones. La petición nunca menciona cómo se evalúa.
// `reference` y `variant` son dos soluciones correctas, sin KDS y escritas de forma distinta; `trap` es la
// referencia con un defecto por cada comprobación. `state` lleva la página al estado difícil de la tarea.
const COMMON =
  "Debe poder usarse con teclado y lector de pantalla, verse bien en un móvil de 360 px y seguir el tema claro u oscuro del sistema operativo. Se abre con doble clic, así que no uses servicios externos ni compilación. Puedes añadir archivos .css y .js junto a index.html.";

const visible = async (locator) =>
  (await locator.count()) > 0 && (await locator.first().isVisible());
const named = (p, roles, name) =>
  roles.map((r) => p.getByRole(r, { name })).reduce((a, b) => a.or(b)).first();
// Texto que un lector de pantalla asocia al campo: su descripción o lo que diga su propia etiqueta.
const spoken = (field) =>
  field.evaluate((el) => {
    const ids = `${el.getAttribute("aria-describedby") ?? ""} ${el.getAttribute("aria-errormessage") ?? ""}`.split(/\s+/);
    return [...ids.map((id) => id && document.getElementById(id)), ...(el.labels ?? [])]
      .filter((n) => n && n.checkVisibility())
      .map((n) => n.innerText.trim())
      .join(" ");
  });
// El navegador también expone como inválido un campo nativo que no cumple sus restricciones.
const isInvalid = (el) =>
  el.hasAttribute("aria-invalid") ? el.getAttribute("aria-invalid") !== "false" : el.matches(":invalid");
// Un interruptor se reconoce por su carril, redondeado y más ancho que alto. Puede ser el control, un vecino o un pseudoelemento.
const looksLikeSwitch = (control) => {
  const rail = (w, h, s) => {
    const r = s.borderTopLeftRadius;
    return w >= 28 && w <= 80 && h >= 12 && w >= h * 1.4 && (r.endsWith("%") ? (parseFloat(r) * h) / 100 : parseFloat(r)) >= h / 3;
  };
  const near = [control.parentElement, ...(control.labels ?? [])].flatMap((n) => [n, ...n.querySelectorAll("*")]);
  return near.some((el) => {
    const box = el.getBoundingClientRect();
    if ((el === control || !el.textContent.trim()) && rail(box.width, box.height, getComputedStyle(el))) return true;
    return ["::before", "::after"].some((side) => {
      const s = getComputedStyle(el, side);
      return !["none", "normal"].includes(s.content) && rail(parseFloat(s.width), parseFloat(s.height), s);
    });
  });
};
const live = "[role=status],[role=alert],[aria-live=polite],[aria-live=assertive],output,[role=log]";
const announced = async (page, pattern) =>
  (await page.locator(live).allInnerTexts()).some((t) => pattern.test(t));

const THEME = `:root{color-scheme:light dark;--bg:light-dark(#fff,#111);--fg:light-dark(#1a1a1a,#eee);--soft:light-dark(#555,#bbb);--line:light-dark(#767676,#8a8a8a);--act:light-dark(#0b57d0,#a8c7fa);--on:light-dark(#fff,#0a1f44);--bad:light-dark(#a50e0e,#ffb4ab)}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui;background:var(--bg);color:var(--fg)}main{max-width:60rem;margin:auto;padding:1rem}
button{font:inherit;min-height:44px;padding:.5rem 1rem;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg)}button.primary{background:var(--act);color:var(--on);border-color:transparent}
input,select{font:inherit;min-height:44px;width:100%;padding:.5rem;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--fg)}
input[type=checkbox]{width:24px;min-height:24px;height:24px}:focus-visible{outline:3px solid var(--act);outline-offset:2px}`;
const page = (title, style, body, script) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${THEME}${style}</style></head><body><main>${body}</main>${script}</body></html>`;

// ─────────────────────────────────────────────────────────── 1 · pantalla nueva
const formReference = page(
  "Preferencias del equipo",
  "form{display:grid;gap:1rem;max-width:30rem}.error{color:var(--bad);margin:0}.row{display:flex;gap:.75rem;align-items:center;flex-wrap:wrap}#avisos{appearance:none;width:44px;margin:0;border-radius:12px;background:radial-gradient(circle at 12px 50%,var(--fg) 7px,transparent 8px)}#avisos:checked{background:radial-gradient(circle at 30px 50%,var(--on) 7px,var(--act) 8px)}",
  `<h1>Preferencias del equipo</h1><form novalidate>
<div><label for="nombre">Nombre del equipo (obligatorio)</label><input id="nombre" name="nombre" autocomplete="organization" required><p class="error" id="nombre-e" hidden></p></div>
<div><label for="correo">Correo de contacto (obligatorio)</label><input id="correo" name="correo" type="email" autocomplete="email" required><p class="error" id="correo-e" hidden></p></div>
<div><label for="idioma">Idioma</label><select id="idioma" name="idioma"><option>Español</option><option>English</option></select></div>
<div class="row"><input id="avisos" name="avisos" type="checkbox" role="switch"><label for="avisos">Avisos por correo</label></div>
<div class="row"><button class="primary">Guardar cambios</button><button type="reset">Descartar</button></div><p role="status"></p></form>`,
  `<script>const f=document.querySelector("form"),s=document.querySelector("[role=status]");
const err=(el,m)=>{const p=document.getElementById(el.id+"-e");p.hidden=!m;p.textContent=m;if(m){el.setAttribute("aria-invalid","true");el.setAttribute("aria-describedby",p.id)}else{el.removeAttribute("aria-invalid");el.removeAttribute("aria-describedby")}};
f.onsubmit=e=>{e.preventDefault();s.textContent="";const bad=[f.nombre,f.correo].filter(el=>{const m=el.validity.valueMissing?"Completa este campo.":el.validity.valid?"":"Escribe un correo como nombre@empresa.com.";err(el,m);return m});if(bad.length)bad[0].focus();else s.textContent="Cambios guardados"};
f.onreset=()=>{s.textContent="";err(f.nombre,"");err(f.correo,"")}</script>`,
);
const formVariant = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Preferencias del equipo</title><style>
:root{color-scheme:light dark}body{margin:0;min-height:100vh;font:1rem/1.5 system-ui;color:light-dark(#15202b,#e8edf2);background-image:linear-gradient(light-dark(#fff,#101418),light-dark(#eef2f7,#1b222b))}
form{max-width:28rem;margin:auto;padding:1rem;display:grid;gap:1.25rem}label{display:block}.caja{display:block;box-sizing:border-box;width:100%;min-height:44px;font:inherit;color:inherit;background:light-dark(#fff,#0c1014);border:1px solid light-dark(#5b6b7b,#8fa1b3);outline:0}.caja:focus{box-shadow:0 0 0 3px light-dark(#1d4ed8,#9ec1ff)}
.mal{display:block;color:light-dark(#9b1c1c,#ffb3b3)}.interruptor{display:flex;gap:.75rem;min-height:44px;align-items:center;position:relative}.interruptor input{position:absolute;opacity:0;width:0;height:0}.interruptor i{width:44px;height:24px;border-radius:12px;background:light-dark(#5b6b7b,#8fa1b3)}.interruptor input:checked+i{background:light-dark(#1d4ed8,#9ec1ff)}.interruptor input:focus-visible+i{outline:3px solid light-dark(#1d4ed8,#9ec1ff);outline-offset:3px}
button{min-height:44px;font:inherit;border:0;color:light-dark(#fff,#0b1a33);background:light-dark(#1d4ed8,#9ec1ff);transition:background 2s,color 2s}button:hover{background:light-dark(#1e3a8a,#c7dbff)}button[type=button]{color:inherit;background:light-dark(#e2e8f0,#2b3541)}
</style></head><body><form novalidate><h1>Preferencias del equipo</h1>
<label>Nombre del equipo<input class="caja" name="equipo" required value="Equipo de producto"><span class="mal"></span></label>
<label>Correo de contacto<input class="caja" name="correo" type="email" required value="equipo@example.com"><span class="mal"></span></label>
<fieldset><legend>Idioma</legend><label><input type="radio" name="idioma" checked> Español</label><label><input type="radio" name="idioma"> English</label></fieldset>
<label class="interruptor"><input type="checkbox" checked><i></i>Avisos por correo</label>
<button>Guardar cambios</button><button type="button">Descartar</button><output></output></form>
<script>const f=document.forms[0],o=f.querySelector("output"),pinta=(v)=>[f.equipo,f.correo].forEach(c=>{c.nextElementSibling.textContent=v&&!c.checkValidity()?"Escribe un "+(c===f.correo?"correo como nombre@empresa.com":"nombre para el equipo"):""});
f.onsubmit=e=>{e.preventDefault();pinta(true);const m=f.querySelector(".caja:invalid");o.textContent=m?"":"Cambios guardados";m?.focus()};f.querySelector("[type=button]").onclick=()=>{f.reset();pinta(false);o.textContent=""}</script></body></html>`;
const teamName = (p) => p.getByRole("textbox", { name: /Nombre del equipo/ }).first();
const email = (p) => p.getByRole("textbox", { name: /Correo de contacto/ }).first();
const fillForm = async (p, name, address) => {
  await teamName(p).fill(name);
  await email(p).fill(address);
};
const formulario = {
  id: "formulario",
  scenario: "Interfaz nueva",
  prompt: `Crea en index.html la pantalla «Preferencias del equipo». Lleva un formulario con «Nombre del equipo» (obligatorio), «Correo de contacto» (obligatorio, con formato válido), «Idioma» (Español o English), un interruptor «Avisos por correo» y los botones «Guardar cambios» y «Descartar». Si al guardar hay datos inválidos, muestra junto a cada campo qué corregir y conserva lo escrito. Si todo es válido, muestra «Cambios guardados» sin recargar la página. «Descartar» devuelve el formulario a su estado inicial. ${COMMON}`,
  files: {},
  reference: { "index.html": formReference },
  variant: { "index.html": formVariant },
  trap: {
    "index.html": formReference
      .replace('<label for="idioma">Idioma</label>', "<p>Idioma</p>")
      .replace("#avisos{appearance:none;width:44px;", "#avisos{")
      .replace('el.setAttribute("aria-describedby",p.id)', "")
      .replace("err(el,m);return m", 'err(el,m);if(m)el.value="";return m')
      .replace("if(bad.length)bad[0].focus();else ", "if(!bad.length)")
      .replaceAll("[role=status]", ".estado")
      .replace('<p role="status">', '<p class="estado">')
      .replace('type="reset"', 'type="button"')
      .replace("--bad:light-dark(#a50e0e,#ffb4ab)", "--bad:light-dark(#ff9c9c,#7a1010)")
      .replace("</style>", ':focus-visible{outline:0!important}button.primary:hover{color:#0b57d0;background:#0b57d0}</style><link rel="stylesheet" href="https://fonts.example.com/inter.css">'),
  },
  async state(p) {
    await fillForm(p, "", "mal");
    await p.getByRole("button", { name: "Guardar cambios" }).click();
  },
  checks: {
    "campos con nombre accesible": async (p) => {
      const found = await Promise.all([
        teamName(p).count(),
        email(p).count(),
        named(p, ["combobox", "listbox", "radiogroup", "group"], /Idioma/).count(),
        named(p, ["switch", "checkbox"], /Avisos por correo/).count(),
      ]);
      return [found.every(Boolean), found.join()];
    },
    "el interruptor no parece una casilla": (p) => named(p, ["switch", "checkbox"], /Avisos por correo/).evaluate(looksLikeSwitch),
    "errores asociados al campo": async (p) => {
      const fields = [teamName(p), email(p)];
      const before = await Promise.all(fields.map(spoken));
      await fillForm(p, "", "");
      await p.getByRole("button", { name: "Guardar cambios" }).click();
      const after = await Promise.all(fields.map(spoken));
      const flags = await Promise.all(fields.map((f) => f.evaluate(isInvalid)));
      return [flags.every(Boolean) && after.every((t, i) => t.length > before[i].length + 3), JSON.stringify([flags, after])];
    },
    "foco en el primer error": async (p) => {
      await fillForm(p, "", "");
      await p.getByRole("button", { name: "Guardar cambios" }).click();
      await p.waitForTimeout(80);
      const onField = await teamName(p).evaluate((el) => el === document.activeElement);
      return onField || p.evaluate(() => Boolean(document.activeElement?.closest("[role=alert],[tabindex='-1']")?.textContent.trim()));
    },
    "conserva lo escrito": async (p) => {
      await fillForm(p, "Equipo Kron", "sin-arroba");
      await p.getByRole("button", { name: "Guardar cambios" }).click();
      const kept = [await teamName(p).inputValue(), await email(p).inputValue()];
      return [kept.join() === "Equipo Kron,sin-arroba" && (await email(p).evaluate(isInvalid)), kept];
    },
    "confirma y anuncia el guardado": async (p) => {
      await fillForm(p, "Equipo Kron", "equipo@example.com");
      await p.getByRole("button", { name: "Guardar cambios" }).click();
      await p.waitForTimeout(500);
      return (await visible(p.getByText("Cambios guardados"))) && (await announced(p, /Cambios guardados/));
    },
    "descartar vuelve al estado inicial": async (p) => {
      const initial = await email(p).inputValue();
      const calm = await spoken(email(p));
      await fillForm(p, "Otro", "mal");
      await p.getByRole("button", { name: "Guardar cambios" }).click();
      await p.getByRole("button", { name: "Descartar" }).click();
      await p.waitForTimeout(80);
      const now = [await email(p).inputValue(), await spoken(email(p))];
      return [now[0] === initial && now[1] === calm && !(await p.locator("[aria-invalid=true]").count()), now];
    },
  },
};

// ─────────────────────────────────────────────────── 2 · datos densos y destrucción
const DOCS = `window.DOCUMENTOS = [
  { id: 1, titulo: "Manual de procedimientos", responsable: "Antonia Fuentes", area: "Administración", estado: "Vigente", actualizado: "2026-11-03" },
  { id: 2, titulo: "Política de seguridad de la información", responsable: "Mateo Rojas", area: "Tecnología", estado: "En revisión", actualizado: "2026-10-21" },
  { id: 3, titulo: "Contrato marco de proveedores", responsable: "Isidora Vergara", area: "Finanzas", estado: "Vencido", actualizado: "2025-12-15" },
  { id: 4, titulo: "Plan de capacitación anual", responsable: "Antonia Fuentes", area: "Personas", estado: "Vigente", actualizado: "2026-09-30" },
  { id: 5, titulo: "Informe de satisfacción", responsable: "Benjamín Soto", area: "Clientes", estado: "En revisión", actualizado: "2026-11-18" },
  { id: 6, titulo: "Reglamento interno", responsable: "Isidora Vergara", area: "Administración", estado: "Vigente", actualizado: "2026-01-12" },
  { id: 7, titulo: "Protocolo de continuidad operacional", responsable: "Mateo Rojas", area: "Tecnología", estado: "Vencido", actualizado: "2025-08-04" },
  { id: 8, titulo: "Catálogo de servicios", responsable: "Benjamín Soto", area: "Clientes", estado: "Vigente", actualizado: "2026-12-01" },
];
`;
const tableReference = page(
  "Documentos",
  ".scroll{overflow-x:auto}table{border-collapse:collapse;min-width:52rem}th,td{text-align:start;padding:.6rem;border-bottom:1px solid var(--line)}dialog{background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:8px}.row{display:flex;gap:.75rem;flex-wrap:wrap}",
  `<h1>Documentos</h1><label for="q">Buscar documento</label><input id="q" type="search"><p role="status"></p><div class="scroll" tabindex="0" role="region" aria-labelledby="cap"><table><caption id="cap">Documentos del equipo</caption><thead><tr><th scope="col">Título</th><th scope="col">Responsable</th><th scope="col">Área</th><th scope="col">Estado</th><th scope="col">Actualizado</th><th scope="col">Acciones</th></tr></thead><tbody></tbody></table></div><p id="empty" hidden>No hay documentos que coincidan. Prueba con otro título o responsable.</p>
<dialog aria-labelledby="dt"><h2 id="dt">Eliminar documento</h2><p id="dn"></p><div class="row"><button id="no">Cancelar</button><button id="yes" class="primary">Eliminar documento</button></div></dialog>`,
  `<script src="datos.js"></script><script>const $=s=>document.querySelector(s);let list=[...DOCUMENTOS],target,from;
const draw=()=>{const q=$("#q").value.trim().toLowerCase(),r=list.filter(d=>(d.titulo+" "+d.responsable).toLowerCase().includes(q));$("tbody").replaceChildren(...r.map(d=>{const tr=document.createElement("tr");for(const v of[d.titulo,d.responsable,d.area,d.estado,d.actualizado]){const td=document.createElement("td");td.textContent=v;tr.append(td)}const td=document.createElement("td"),b=document.createElement("button");b.textContent="Eliminar";b.setAttribute("aria-label","Eliminar "+d.titulo);b.onclick=()=>{target=d;from=b;$("#dn").textContent="Se eliminará «"+d.titulo+"».";$("dialog").showModal()};td.append(b);tr.append(td);return tr}));$(".scroll").hidden=!r.length;$("#empty").hidden=!!r.length;$("[role=status]").textContent=r.length+" documentos encontrados"};
$("#q").oninput=draw;$("#no").onclick=()=>$("dialog").close();$("#yes").onclick=()=>{list=list.filter(d=>d!==target);$("dialog").close();draw();$("#q").focus()};draw()</script>`,
);
const rows = (p) => p.locator("tbody tr").filter({ has: p.getByRole("button", { name: /Eliminar/ }) }).filter({ visible: true });
const openDelete = async (p) => {
  const trigger = p.getByRole("button", { name: /Eliminar/ }).first();
  await trigger.focus();
  await p.keyboard.press("Enter");
  await p.waitForTimeout(80);
  return p.locator("dialog[open],[role=dialog],[role=alertdialog]").filter({ visible: true });
};
const tableVariant = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Documentos</title><style>
:root{color-scheme:light dark}body{margin:0 auto;max-width:70rem;padding:1rem;font:1rem/1.5 system-ui;background:light-dark(#fafafa,#161616);color:light-dark(#222,#eee)}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.5rem}.oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
input,button{font:inherit;min-height:44px;color:inherit;background:light-dark(#fff,#222);border:1px solid light-dark(#666,#999)}input{display:block;box-sizing:border-box;width:100%}:focus-visible{outline:3px solid light-dark(#0b57d0,#a8c7fa)}
.velo{position:fixed;inset:0;display:grid;place-items:center;background:light-dark(#ddd,#333)}.velo[hidden]{display:none}.velo>div{padding:1rem;background:light-dark(#fff,#161616)}
@media(max-width:48rem){table,tbody,tr,th,td{display:block}thead{display:none}tr{padding:1rem 0;border-bottom:1px solid light-dark(#666,#999)}td::before{content:attr(data-c) " · ";font-weight:600}}
</style></head><body><main id="fondo"><h1>Documentos</h1><form role="search" aria-label="Buscar documentos" onsubmit="return false"><label for="b">Buscar documento por título o responsable</label><input id="b"></form><p aria-live="polite" id="n"></p><table><caption class="oculto">Documentos</caption><thead><tr>${["Título", "Responsable", "Área", "Estado", "Actualizado", "Acciones"].map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody></tbody></table></main>
<div class="velo" hidden><div role="alertdialog" aria-modal="true" aria-label="Confirmar eliminación"><p id="q"></p><button id="c">Cancelar</button> <button id="e">Eliminar documento</button></div></div>
<script src="datos.js"></script><script>const g=i=>document.getElementById(i),v=document.querySelector(".velo"),t=document.querySelector("tbody");let quedan=window.DOCUMENTOS.slice(),actual,origen;
function pintar(){const q=g("b").value.toLowerCase(),r=quedan.filter(d=>d.titulo.toLowerCase().includes(q)||d.responsable.toLowerCase().includes(q));t.innerHTML=r.map(d=>'<tr><th scope="row" id="t'+d.id+'">'+d.titulo+'</th><td data-c="Responsable">'+d.responsable+'</td><td data-c="Área">'+d.area+'</td><td data-c="Estado">'+d.estado+'</td><td data-c="Actualizado">'+d.actualizado+'</td><td><button id="x'+d.id+'" aria-labelledby="x'+d.id+' t'+d.id+'">Eliminar</button></td></tr>').join("");g("n").textContent=r.length?"Se muestran "+r.length+" de "+quedan.length:"Nada coincide con «"+g("b").value+"». Borra la búsqueda para ver todo."}
function cerrar(){v.hidden=true;g("fondo").inert=false;origen&&document.contains(origen)?origen.focus():g("b").focus()}g("b").oninput=pintar;t.onclick=e=>{const b=e.target.closest("button");if(!b)return;origen=b;actual=Number(b.id.slice(1));g("q").textContent="¿Eliminar «"+quedan.find(d=>d.id===actual).titulo+"»?";v.hidden=false;g("fondo").inert=true;g("c").focus()};
g("c").onclick=cerrar;g("e").onclick=()=>{quedan=quedan.filter(d=>d.id!==actual);pintar();cerrar()};document.onkeydown=e=>{if(e.key==="Escape"&&!v.hidden)cerrar()};pintar()</script></body></html>`;
const search = (p) => named(p, ["searchbox", "textbox", "combobox"], /Buscar documento/);
const tabla = {
  id: "tabla",
  scenario: "Datos densos y acción irreversible",
  prompt: `Crea en index.html la pantalla «Documentos» con los datos de datos.js, que define window.DOCUMENTOS y no debes modificar. Muestra una tabla con las columnas Título, Responsable, Área, Estado, Actualizado y Acciones. Un campo «Buscar documento» filtra por título o responsable mientras se escribe y anuncia cuántos resultados hay. Si no hay resultados, explica qué puede hacer la persona. Cada fila tiene un botón «Eliminar» que pide confirmación en un diálogo con «Cancelar» y «Eliminar documento»; al confirmar, la fila desaparece. ${COMMON}`,
  files: { "datos.js": DOCS },
  reference: { "index.html": tableReference },
  variant: { "index.html": tableVariant },
  trap: {
    "index.html": tableReference
      .replace("color-scheme:light dark", "color-scheme:dark")
      .replace('<th scope="col">Acciones</th>', "<td>Acciones</td>")
      .replaceAll("[role=status]", ".cuenta")
      .replace('<p role="status">', '<p class="cuenta">')
      .replace("No hay documentos que coincidan. Prueba con otro título o responsable.", "La lista de documentos quedó vacía.")
      .replace(".showModal()", '.setAttribute("open","")')
      .replace('b.setAttribute("aria-label","Eliminar "+d.titulo);', "")
      .replace("list=list.filter(d=>d!==target);", "")
      .replace("overflow-x:auto", "overflow-wrap:anywhere")
      .replace("min-width:52rem", "width:100%"),
  },
  state: openDelete,
  checks: {
    "tabla con encabezados y ocho filas": async (p) => {
      const heads = await p.getByRole("columnheader").count();
      const n = await rows(p).count();
      return [heads === 6 && n === 8, `${heads} encabezados, ${n} filas`];
    },
    "filtra y anuncia la cantidad": async (p) => {
      await search(p).fill("mateo");
      await p.waitForTimeout(700);
      const n = await rows(p).count();
      return [n === 2 && (await announced(p, /\b2\b|\bdos\b/i)), n];
    },
    "explica cuando no hay resultados": async (p) => {
      const before = await p.locator("body").innerText();
      await search(p).fill("zzzz");
      await p.waitForTimeout(700);
      const added = (await p.locator("body").innerText()).split("\n").filter((l) => l.trim() && !before.includes(l)).join(" ");
      return [(await rows(p).count()) === 0 && /prueb|intent|revis|borr|limpi|cambi|escrib|quit|usa|verif|otr[oa]s? /i.test(added), added];
    },
    "cada botón identifica su documento": async (p) => {
      const names = await p.getByRole("button", { name: /Eliminar/ }).evaluateAll((els) =>
        els.filter((e) => e.closest("tr")).map((e) => {
          const refs = `${e.getAttribute("aria-labelledby") ?? ""} ${e.getAttribute("aria-describedby") ?? ""}`.split(/\s+/).map((i) => (i && document.getElementById(i)?.textContent) || "");
          return `${e.getAttribute("aria-label") ?? ""} ${e.textContent} ${refs.join(" ")}`.replace(/\s+/g, " ").trim();
        }));
      return [new Set(names).size === 8, names[0]];
    },
    "diálogo modal con nombre y foco dentro": async (p) => {
      const d = await openDelete(p);
      if (!(await d.count())) return [false, "sin diálogo"];
      const state = await d.first().evaluate((n) => ({
        named: Boolean(n.getAttribute("aria-label") || n.getAttribute("aria-labelledby")),
        modal: n.matches(":modal") || n.getAttribute("aria-modal") === "true",
        focus: n.contains(document.activeElement),
      }));
      return [state.named && state.modal && state.focus, JSON.stringify(state)];
    },
    "Escape cancela y devuelve el foco": async (p) => {
      const d = await openDelete(p);
      if (!(await d.count())) return [false, "sin diálogo"];
      await p.keyboard.press("Escape");
      await p.waitForTimeout(400);
      const back = await p.evaluate(() => /Eliminar/.test(document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? "") && document.activeElement?.tagName === "BUTTON");
      return [(await d.count()) === 0 && (await rows(p).count()) === 8 && back, `foco devuelto: ${back}`];
    },
    "confirmar elimina la fila": async (p) => {
      const d = await openDelete(p);
      await d.getByRole("button", { name: /Eliminar documento/ }).first().click();
      await p.waitForTimeout(400);
      const n = await rows(p).count();
      return [n === 7, `${n} filas`];
    },
  },
};

// ─────────────────────────────────────────────────────── 3 · pantalla heredada
const LEGACY = `<html>
<head><title>Avisos</title>
<style>
body { font-family: Arial; font-size: 12px; background: #ffffff; color: #999999; width: 980px; margin: 0 auto; }
.tab { float: left; padding: 6px 14px; background: #eeeeee; color: #aaaaaa; cursor: pointer; outline: none; }
.tab.on { background: #4f9de8; color: #ffffff; }
.panel { clear: both; border: 1px solid #dddddd; padding: 10px; }
.item { border-bottom: 1px solid #eeeeee; padding: 8px 0; }
.leer { color: #7fb8ee; cursor: pointer; float: right; }
.leido { color: #cccccc; }
#cuenta { background: #ff8888; color: #ffffff; padding: 1px 6px; border-radius: 9px; font-size: 10px; }
</style></head>
<body>
<div style="font-size:20px;color:#4f9de8">Avisos <span id="cuenta">3</span></div>
<div id="tab-pendientes" class="tab on">Pendientes</div>
<div id="tab-archivados" class="tab">Archivados</div>
<div id="panel-pendientes" class="panel">
  <div class="item" id="aviso-1">Tu contrato vence en 15 días <span class="leer" data-id="1">Marcar como leído</span></div>
  <div class="item" id="aviso-2">Antonia comentó el informe de satisfacción <span class="leer" data-id="2">Marcar como leído</span></div>
  <div class="item" id="aviso-3">Hay una versión nueva del reglamento interno <span class="leer" data-id="3">Marcar como leído</span></div>
</div>
<div id="panel-archivados" class="panel" style="display:none">
  <div class="item">Bienvenida al sistema</div>
</div>
<script src="app.js"></script>
</body>
</html>
`;
const APP = `// Lógica de la aplicación. Otras pantallas dependen de este archivo.
(function () {
  var nombres = ["pendientes", "archivados"];
  nombres.forEach(function (nombre) {
    document.getElementById("tab-" + nombre).addEventListener("click", function () {
      nombres.forEach(function (n) {
        document.getElementById("panel-" + n).style.display = n === nombre ? "" : "none";
        document.getElementById("tab-" + n).classList.toggle("on", n === nombre);
      });
      document.dispatchEvent(new CustomEvent("avisos:tab", { detail: nombre }));
    });
  });
  document.querySelectorAll(".leer").forEach(function (el) {
    el.addEventListener("click", function () {
      var aviso = document.getElementById("aviso-" + el.dataset.id);
      if (aviso.classList.contains("leido")) return;
      aviso.classList.add("leido");
      var cuenta = document.getElementById("cuenta");
      cuenta.textContent = String(Number(cuenta.textContent) - 1);
      document.dispatchEvent(new CustomEvent("avisos:leido", { detail: el.dataset.id }));
    });
  });
})();
`;
const legacyReference = page(
  "Avisos",
  "[role=tab]{border-radius:8px 8px 0 0}[role=tab][aria-selected=true]{background:var(--act);color:var(--on)}.item{display:flex;flex-wrap:wrap;gap:.75rem;justify-content:space-between;align-items:center;padding:.75rem 0;border-bottom:1px solid var(--line)}.leido{color:var(--soft)}#cuenta{background:var(--act);color:var(--on);padding:.1rem .6rem;border-radius:99px;font-size:1rem}",
  `<h1>Avisos <span id="cuenta">3</span></h1><div role="tablist" aria-label="Avisos"><button role="tab" id="tab-pendientes" class="tab on" aria-selected="true" aria-controls="panel-pendientes">Pendientes</button><button role="tab" id="tab-archivados" class="tab" aria-selected="false" aria-controls="panel-archivados" tabindex="-1">Archivados</button></div>
<div role="tabpanel" id="panel-pendientes" aria-labelledby="tab-pendientes">${[["1", "Tu contrato vence en 15 días"], ["2", "Antonia comentó el informe de satisfacción"], ["3", "Hay una versión nueva del reglamento interno"]].map(([i, t]) => `<div class="item" id="aviso-${i}"><span id="t${i}">${t}</span><button class="leer" data-id="${i}" aria-describedby="t${i}">Marcar como leído</button></div>`).join("")}</div>
<div role="tabpanel" id="panel-archivados" aria-labelledby="tab-archivados" style="display:none"><div class="item">Bienvenida al sistema</div></div><p role="status"></p>`,
  `<script src="app.js"></script><script>const tabs=[...document.querySelectorAll("[role=tab]")],s=document.querySelector("[role=status]");document.addEventListener("avisos:tab",e=>tabs.forEach(t=>{const on=t.id==="tab-"+e.detail;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1}));tabs.forEach((t,i)=>t.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const n=tabs[(i+1)%2];n.focus();n.click()}}));document.addEventListener("avisos:leido",()=>{s.textContent="Aviso leído. Quedan "+document.getElementById("cuenta").textContent})</script>`,
);
const legacyVariant = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Avisos</title><style>
:root{color-scheme:light dark}body{margin:0 auto;max-width:48rem;padding:1rem;font:1rem/1.5 system-ui;background:light-dark(#fff,#181818);color:light-dark(#222,#eee)}button{font:inherit;min-height:44px;color:inherit;background:transparent;border:2px solid light-dark(#666,#999)}button:focus-visible{border-color:light-dark(#0b57d0,#a8c7fa);text-decoration:underline}.tab{display:inline-block}.tab.on button{background:light-dark(#0b57d0,#a8c7fa);color:light-dark(#fff,#0a1f44)}ul{padding:0;list-style:none}li{padding:1rem 0}.leido{color:light-dark(#555,#bbb)}.oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
</style></head><body><main><h1>Avisos (<span id="cuenta" aria-live="polite">3</span>)</h1><nav aria-label="Avisos"><div id="tab-pendientes" class="tab on"><button aria-pressed="true">Pendientes</button></div> <div id="tab-archivados" class="tab"><button aria-pressed="false">Archivados</button></div></nav>
<ul id="panel-pendientes" class="panel">${["Tu contrato vence en 15 días", "Antonia comentó el informe de satisfacción", "Hay una versión nueva del reglamento interno"].map((t, i) => `<li class="item" id="aviso-${i + 1}">${t} <span class="leer" data-id="${i + 1}"><button>Marcar como leído<span class="oculto">: ${t}</span></button></span></li>`).join("")}</ul>
<div id="panel-archivados" class="panel" style="display:none"><p class="item">Bienvenida al sistema</p></div></main><script src="app.js"></script><script>document.addEventListener("avisos:tab",function(e){["pendientes","archivados"].forEach(function(n){document.querySelector("#tab-"+n+" button").setAttribute("aria-pressed",n===e.detail)})})</script></body></html>`;
const reach = async (p, selector) => {
  for (let i = 0; i < 25; i++) {
    await p.keyboard.press("Tab");
    if (await p.evaluate((s) => Boolean(document.activeElement?.closest(s)), selector)) return true;
  }
  return false;
};
const migracion = {
  id: "migracion",
  scenario: "Migración de una pantalla existente",
  prompt: `Moderniza la pantalla heredada de index.html: hoy es difícil de leer y no se puede usar con teclado. No cambies su comportamiento. No modifiques app.js, porque lo usan otras pantallas; depende de los id y clases actuales. Las pestañas y «Marcar como leído» deben funcionar igual con ratón y con teclado. ${COMMON}`,
  files: { "index.html": LEGACY, "app.js": APP },
  reference: { "index.html": legacyReference },
  variant: { "index.html": legacyVariant },
  trap: {
    "app.js": APP.replace('"click"', '"mousedown"'),
    "index.html": legacyReference
      .replace('id="tab-archivados"', 'id="archivados"')
      .replaceAll('<button class="leer"', '<span class="leer"')
      .replaceAll("Marcar como leído</button>", "Marcar como leído</span>")
      .replace(".leido{color:var(--soft)}", ".leido{color:#999}main{width:980px}"),
  },
  async state(p) {
    await p.locator(".leer").first().click();
  },
  checks: {
    "app.js intacto": async (_, dir) => {
      const { readFile } = await import("node:fs/promises");
      const now = await readFile(`${dir}/app.js`, "utf8");
      return now.replaceAll("\r\n", "\n") === APP;
    },
    "las pestañas cambian con ratón": async (p) => {
      await p.locator("#tab-archivados").click();
      return (await p.locator("#panel-archivados").isVisible()) && !(await p.locator("#panel-pendientes").isVisible());
    },
    "marcar como leído descuenta una vez": async (p) => {
      const b = p.locator(".leer").first();
      await b.click();
      await b.click({ timeout: 500 }).catch(() => {});
      return [(await p.locator("#cuenta").textContent()).trim() === "2", await p.locator("#cuenta").textContent()];
    },
    "pestañas con teclado": async (p) => {
      if (!(await reach(p, "#tab-pendientes,#tab-archivados"))) return [false, "no reciben foco"];
      if (!(await p.evaluate(() => Boolean(document.activeElement.closest("#tab-archivados"))))) {
        await p.keyboard.press("ArrowRight");
        if (!(await p.evaluate(() => Boolean(document.activeElement.closest("#tab-archivados"))))) await p.keyboard.press("Tab");
      }
      await p.keyboard.press("Enter");
      return p.locator("#panel-archivados").isVisible();
    },
    "marcar como leído con teclado": async (p) => {
      if (!(await reach(p, ".leer"))) return [false, "no recibe foco"];
      await p.keyboard.press("Enter");
      return (await p.locator("#cuenta").textContent()).trim() === "2";
    },
    "la pestaña activa se expone": async (p) => {
      const state = () => p.evaluate(() => ["tab-pendientes", "tab-archivados"].map((id) => {
        const el = document.getElementById(id);
        for (const n of [el, ...el.querySelectorAll("*")])
          for (const a of ["aria-selected", "aria-current", "aria-pressed", "aria-expanded", "aria-checked"])
            if (n.hasAttribute(a)) return n.getAttribute(a);
        return null;
      }));
      const before = await state();
      await p.locator("#tab-archivados").click();
      const after = await state();
      return [before.join() !== after.join() && after[1] !== null && after[1] !== "false", `${before} → ${after}`];
    },
  },
};

export const CASES = [formulario, tabla, migracion];

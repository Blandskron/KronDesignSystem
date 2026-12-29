const get = (id) => document.getElementById(id);
const buttons = [...document.querySelectorAll(".preview button[type=button]")];
const names = buttons.map((b) => b.textContent);
document.addEventListener("kron-brands", ({ detail }) => {
  for (const name of detail)
    get("brand").add(new Option(name, name.toLowerCase()));
  get("brand").value = "kronflow";
  refresh();
});
const originals = new Map(
  [...document.querySelectorAll(".sample")].map((card) => [
    card,
    card.querySelector(".preview").cloneNode(true),
  ]),
);
function refresh() {
  for (const id of ["theme", "density", "brand"])
    document.body.dataset[id] = get(id).value;
  buttons.forEach((b, i) => {
    b.disabled = get("state").value !== "normal";
    b.textContent = get("state").value === "loading" ? "Cargando…" : names[i];
    b.removeAttribute("aria-busy");
    if (get("state").value === "loading") b.setAttribute("aria-busy", "true");
    if (i < 4)
      b.hidden =
        get("variant").value !== "all" &&
        get("variant").value !== (b.dataset.variant || "primary");
  });
  for (const card of document.querySelectorAll(".sample")) {
    const clone = card.querySelector(".preview button")
      ? card.querySelector(".preview").cloneNode(true)
      : originals.get(card).cloneNode(true);
    clone.querySelectorAll("[hidden]").forEach((n) => n.remove());
    card.querySelector("code").textContent = clone.innerHTML.trim();
  }
  const styles = getComputedStyle(document.body);
  get("palette").replaceChildren();
  for (const key of [
    "bg",
    "surface",
    "text",
    "brand-base",
    "brand-foreground",
    "brand-selected",
    "success",
    "warning",
    "error",
  ]) {
    const item = document.createElement("div"),
      swatch = document.createElement("i");
    const prop = "--kron-" + key;
    swatch.style.backgroundColor = "var(" + prop + ")";
    const label = document.createElement("code");
    label.textContent = prop;
    item.append(swatch, label, styles.getPropertyValue(prop).trim());
    get("palette").append(item);
  }
}
document
  .querySelectorAll(".top select,.tools select")
  .forEach((el) => el.addEventListener("change", refresh));
for (const copy of document.querySelectorAll(".copy"))
  copy.onclick = async () => {
    const code = copy.closest(".sample").querySelector("code");
    try {
      await navigator.clipboard.writeText(code.textContent);
      get("feedback").textContent = "HTML copiado";
      copy.textContent = "Copiado";
    } catch {
      code.closest("details").open = true;
      window.getSelection().selectAllChildren(code);
      copy.textContent = "Usa Ctrl/Cmd+C";
    }
    setTimeout(() => {
      copy.textContent = "Copiar";
      get("feedback").textContent = "";
    }, 2200);
  };
window.addEventListener("hashchange", () => {
  for (const a of document.querySelectorAll("aside a"))
    if (a.hash === location.hash) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refresh);
if (!("commandForElement" in HTMLButtonElement.prototype))
  document.querySelector("[commandfor]").onclick = () =>
    get("demo").showModal();
refresh();

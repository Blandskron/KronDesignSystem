const select = (s) => document.querySelector(s);
select("[data-confirm]").onsubmit = (e) => {
  e.preventDefault();
  e.target.querySelector("output").textContent = e.target.dataset.confirm;
};
select("[data-chat]").onsubmit = (e) => {
  e.preventDefault();
  const p = document.createElement("p");
  p.textContent = e.target.querySelector("input").value;
  select("[role=log]").append(p);
  e.target.reset();
};
select("[data-count]").onclick = (e) =>
  (e.target.nextElementSibling.textContent =
    "Líneas: " + select("textarea").value.split("\n").length);
select("[data-filter]").oninput = (e) => {
  const area = e.target.closest("section");
  const items = [...area.querySelectorAll("li")];
  for (const li of items)
    li.hidden = !li.textContent
      .toLocaleLowerCase("es")
      .includes(e.target.value.toLocaleLowerCase("es"));
  area.querySelector("output").textContent =
    "Resultados: " + items.filter((li) => !li.hidden).length;
};
select("[data-panel]").onclick = (e) => {
  const panel = select("#inspector");
  panel.hidden = !panel.hidden;
  e.target.setAttribute("aria-expanded", String(!panel.hidden));
};

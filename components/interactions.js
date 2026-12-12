// Optional enhancement for native markup. Also usable as a side-effect ES module.
for (const group of document.querySelectorAll(".kron [data-k-tabs]")) {
  const list = group.querySelector("nav");
  const tabs = [...list.querySelectorAll("a")];
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
  if (!tabs.length || panels.some((panel) => !group.contains(panel))) continue;
  list.setAttribute("role", "tablist");
  function select(index) {
    tabs.forEach((tab, i) => {
      tab.tabIndex = index === i ? 0 : -1;
      tab.setAttribute("aria-selected", String(index === i));
      panels[i].hidden = index !== i;
    });
  }
  tabs.forEach((tab, i) => {
    tab.setAttribute("role", "tab");
    tab.id ||= panels[i].id + "-tab";
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      select(i);
    });
    tab.addEventListener("keydown", (e) => {
      const direction = getComputedStyle(group).direction === "rtl" ? -1 : 1;
      const next = {
        ArrowRight: i + direction,
        ArrowLeft: i - direction,
        Home: 0,
        End: tabs.length - 1,
        " ": i,
      }[e.key];
      if (typeof next !== "number") return;
      e.preventDefault();
      const n = (next + tabs.length) % tabs.length;
      select(n);
      tabs[n].focus();
    });
  });
  select(0);
}
for (const group of document.querySelectorAll(".kron [data-k-tip]")) {
  const tip = group.querySelector("[role=tooltip]");
  const show = () => (tip.hidden = false);
  const hide = () => (tip.hidden = true);
  hide();
  group.addEventListener("focusin", show);
  group.addEventListener("pointerenter", show);
  group.addEventListener("focusout", hide);
  group.addEventListener("pointerleave", () => {
    if (!group.matches(":focus-within")) hide();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
}
for (const area of document.querySelectorAll(".kron [data-k-commands]")) {
  const search = area.querySelector("input");
  const actions = [...area.querySelectorAll("a")];
  search.addEventListener("input", () => {
    for (const item of actions)
      item.hidden = !item.textContent
        .toLocaleLowerCase()
        .includes(search.value.toLocaleLowerCase());
    area.querySelector("output").textContent = String(
      actions.filter((a) => !a.hidden).length,
    );
  });
}

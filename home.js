const theme = document.getElementById("theme");
theme.hidden = false;
const device = matchMedia("(prefers-color-scheme: dark)");
const isDark = () =>
  document.body.dataset.theme === "system"
    ? device.matches
    : document.body.dataset.theme === "dark";
const sync = () => theme.setAttribute("aria-pressed", String(isDark()));
theme.onclick = () => {
  document.body.dataset.theme = isDark() ? "light" : "dark";
  sync();
};
device.addEventListener("change", sync);
sync();
const compact = document.getElementById("compact");
compact.onchange = () =>
  (document.body.dataset.density = compact.checked ? "compact" : "default");
document.addEventListener("kron-brands", ({ detail }) => {
  const brand = document.getElementById("brand");
  for (const name of detail) brand.add(new Option(name, name.toLowerCase()));
  brand.value = document.body.dataset.brand;
  brand.onchange = () => {
    document.body.dataset.brand = brand.value;
    document.getElementById("badge").textContent =
      brand.selectedOptions[0].text;
  };
  document.getElementById("brand-field").hidden = false;
});

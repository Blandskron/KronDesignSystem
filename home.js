const theme = document.getElementById("theme");
theme.hidden = false;
theme.onclick = () => {
  const dark = document.body.dataset.theme !== "dark";
  document.body.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
};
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

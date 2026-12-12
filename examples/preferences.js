document.querySelector("form").onsubmit = (e) => {
  e.preventDefault();
  for (const [k, v] of new FormData(e.target)) document.body.dataset[k] = v;
  e.target.querySelector("output").textContent = "Preferencias aplicadas.";
};

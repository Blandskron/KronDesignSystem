import React from "react";
import { createRoot } from "react-dom/client";
import { createApp, h } from "vue";
import "@angular/compiler";
import { Component } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
const label = "Guardar";
createRoot(document.querySelector("#react")).render(
  React.createElement("button", { className: "k-button" }, label),
);
createApp({ render: () => h("button", { class: "k-button" }, label) }).mount(
  "#vue",
);
class Example {}
Component({
  standalone: true,
  selector: "kds-example",
  template: '<button class="k-button">Guardar</button>',
})(Example);
bootstrapApplication(Example);

export default {
  extends: "stylelint-config-standard",
  rules: {
    // Las líneas en blanco no cambian el resultado.
    "rule-empty-line-before": null,
    "at-rule-empty-line-before": null,
    "comment-empty-line-before": null,
    "declaration-empty-line-before": null,
    // min-width y max-width funcionan en más navegadores que la sintaxis de rango.
    "media-feature-range-notation": null,
  },
};

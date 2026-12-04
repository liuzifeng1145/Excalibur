/* Native same-origin cross-document View Transitions are enabled from CSS.
   No JS interception or dark overlay is used, so supported browsers navigate
   seamlessly. Older browsers simply keep their normal instant navigation. */
(function () {
  if (window.CSS && CSS.supports && CSS.supports('view-transition-name: root')) return;
  /* Intentionally no fallback interstitial: a dark flash would break the
     seamless requirement. */
})();

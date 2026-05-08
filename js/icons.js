(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PlasmidIcons = factory();
    root.PlasmidIcons.hydrate();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const base = 'class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const icons = {
    plasmid: `<svg ${base}><circle cx="12" cy="12" r="6.8"/><path d="M12 5.2c2.8 2.1 4.8 3.9 6.4 6.8M5.6 12c1.6-2.9 3.6-4.7 6.4-6.8"/><path d="M8.2 15.8h3.2M13.1 8.2h2.8"/></svg>`,
    patient: `<svg ${base}><path d="M12 12.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M5.5 20a6.8 6.8 0 0 1 13 0"/><path d="M17.5 7.7h3M19 6.2v3"/></svg>`,
    builder: `<svg ${base}><circle cx="12" cy="12" r="6.2"/><path d="M12 5.8v4.1M17.9 12h-4.1M12 18.2v-4.1M6.1 12h4.1"/><path d="M4 4l3 3M20 4l-3 3"/></svg>`,
    enzyme: `<svg ${base}><path d="M5 6h14v5H5z"/><path d="M8 11l-3 7M16 11l3 7"/><path d="M9.5 16h5"/><path d="M10 6V4M14 6V4"/></svg>`,
    dna: `<svg ${base}><path d="M7 4c6 4 6 12 0 16M17 4c-6 4-6 12 0 16"/><path d="M8.5 7h7M8.5 12h7M8.5 17h7"/></svg>`,
    lab: `<svg ${base}><path d="M9 3h6"/><path d="M10 3v5.5l-4.5 8A3 3 0 0 0 8.1 21h7.8a3 3 0 0 0 2.6-4.5l-4.5-8V3"/><path d="M8 15h8"/></svg>`,
    screen: `<svg ${base}><circle cx="12" cy="12" r="8"/><circle cx="9" cy="10" r="1.5"/><circle cx="14.5" cy="9.5" r="1.5"/><circle cx="13" cy="15" r="1.5"/></svg>`,
    arrow: `<svg ${base}><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`,
    check: `<svg ${base}><path d="M4.5 12.5l4.5 4.5L19.5 6.5"/></svg>`,
  };

  // Return SVG markup for a named icon.
  function getIcon(name) {
    return icons[name] || "";
  }

  // Replace data-icon placeholders with inline SVG.
  function hydrate(rootNode) {
    const scope = rootNode || (typeof document !== "undefined" ? document : null);
    if (!scope) return;
    scope.querySelectorAll("[data-icon]").forEach((node) => {
      node.innerHTML = getIcon(node.dataset.icon);
    });
  }

  return { getIcon, hydrate, icons };
});

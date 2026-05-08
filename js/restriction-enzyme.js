const logic = window.RestrictionLogic;

const PHASES = ["recognition", "binding", "cutting", "complete"];

const copy = {
  sticky: {
    idle: "The selected enzyme searches for its matching restriction site.",
    recognition: "The enzyme locates a palindromic recognition sequence on both DNA strands.",
    binding: "The enzyme recognises the palindrome and binds at the restriction site.",
    cutting: "The enzyme cuts the two strands at staggered positions, not straight across.",
    complete: "Sticky ends are exposed. Complementary overhangs can anneal with matching DNA fragments.",
    final: "Sticky ends - complementary overhangs allow annealing.",
  },
  blunt: {
    idle: "SmaI is ready to search for the blunt-end restriction site.",
    recognition: "SmaI locates the palindromic CCCGGG sequence.",
    binding: "The enzyme binds to the restriction site before cutting both strands.",
    cutting: "Both strands are cut at the same aligned position, creating a straight break.",
    complete: "Blunt ends are exposed. There are no single-stranded overhangs to base-pair first.",
    final: "Blunt ends - straight cuts leave no overhang.",
  },
};

const labels = {
  recognition: "Recognition",
  binding: "Enzyme recognises palindrome.",
  cutting: { sticky: "Staggered cut", blunt: "Straight cut" },
};

// Create a reusable DNA cutting animation controller.
function createDemo(config) {
  const state = { enzymeName: config.enzymeName, phase: "idle", timers: [] };
  const dom = {
    select: config.selectId ? document.querySelector(config.selectId) : null,
    cut: document.querySelector(config.cutId),
    reset: document.querySelector(config.resetId),
    canvas: document.querySelector(config.canvasId),
    dna: document.querySelector(config.dnaId),
    phase: document.querySelector(config.phaseId),
    final: document.querySelector(config.finalId),
    annotation: document.querySelector(config.annotationId),
  };

  // Render both DNA strands for the active enzyme.
  function renderDna() {
    const rows = logic.buildSequenceRows(state.enzymeName);
    const topCut = rows.siteStart + rows.enzyme.topCutAfter - 1;
    const bottomCut = rows.siteStart + rows.enzyme.bottomCutAfter - 1;
    dom.dna.innerHTML = `
      <div class="enzyme" aria-hidden="true">${state.enzymeName}</div>
      ${renderRow("top", "5'", "3'", rows.top, rows, topCut)}
      ${renderRow("bottom", "3'", "5'", rows.bottom, rows, bottomCut)}
    `;
  }

  // Render one strand with site, cut, overhang, and fragment classes.
  function renderRow(name, startLabel, endLabel, bases, rows, cutIndex) {
    const baseMarkup = bases
      .map((base, index) => {
        const inSite = index >= rows.siteStart && index <= rows.siteEnd;
        const isSticky = rows.enzyme.cutStyle === "sticky";
        const overhang = isSticky && inSite && index > rows.siteStart && index < rows.siteEnd;
        const bluntEdge = !isSticky && (index === cutIndex || index === cutIndex + 1);
        const fragment = index <= cutIndex ? "left-fragment" : "right-fragment";
        const classes = ["base", inSite && "site", overhang && "overhang", bluntEdge && "blunt-edge", index === cutIndex && "cut-after", fragment]
          .filter(Boolean)
          .join(" ");
        return `<span class="${classes}" data-base="${base}" aria-label="${name} base ${base}">${base}</span>`;
      })
      .join("");
    return `<div class="strand ${name}"><span class="strand-label">${startLabel}</span>${baseMarkup}<span class="strand-label">${endLabel}</span></div>`;
  }

  // Move the animation to a named phase and update labels.
  function setPhase(phase) {
    state.phase = phase;
    dom.canvas.className = `animation-canvas phase-${phase}`;
    dom.phase.textContent = typeof labels[phase] === "object" ? labels[phase][config.kind] : labels[phase] || "";
    dom.final.textContent = phase === "complete" ? copy[config.kind].final : "";
    dom.annotation.textContent = copy[config.kind][phase];
    dom.cut.disabled = phase !== "idle" && phase !== "complete";
    if (config.onComplete) config.onComplete(phase === "complete");
  }

  // Start the four-phase cut animation.
  function playAnimation() {
    clearTimers();
    setPhase(PHASES[0]);
    state.timers.push(setTimeout(() => setPhase(PHASES[1]), 800));
    state.timers.push(setTimeout(() => setPhase(PHASES[2]), 1400));
    state.timers.push(setTimeout(() => setPhase(PHASES[3]), 2200));
  }

  // Stop pending animation timers.
  function clearTimers() {
    state.timers.forEach((timer) => clearTimeout(timer));
    state.timers = [];
  }

  // Restore the animation to its initial state.
  function reset() {
    clearTimers();
    renderDna();
    setPhase("idle");
  }

  dom.cut.addEventListener("click", playAnimation);
  dom.reset.addEventListener("click", reset);
  if (dom.select) {
    dom.select.addEventListener("change", () => {
      state.enzymeName = dom.select.value;
      reset();
    });
  }
  reset();
  return { reset };
}

const tryForm = document.querySelector("#try-form");
const input = document.querySelector("#sequence-input");
const result = document.querySelector("#try-result");

// Validate a custom six-base sequence as a reverse-complement palindrome.
function checkSequence(event) {
  event.preventDefault();
  const seq = input.value.trim().toUpperCase();
  const ok = logic.isPalindrome(seq);
  result.className = `status-message ${ok ? "success" : "error"}`;
  result.textContent = ok
    ? "This is a palindromic sequence - a restriction enzyme could recognise it!"
    : "Not palindromic - restriction enzymes need sequences that read the same on both strands.";
}

createDemo({
  kind: "sticky",
  enzymeName: "EcoRI",
  selectId: "#enzyme-select",
  cutId: "#cut-button",
  resetId: "#reset-button",
  canvasId: "#animation-canvas",
  dnaId: "#dna-wrap",
  phaseId: "#phase-label",
  finalId: "#sticky-label",
  annotationId: "#annotation-text",
  onComplete: (complete) => tryForm.classList.toggle("visible", complete),
});

createDemo({
  kind: "blunt",
  enzymeName: "SmaI",
  cutId: "#blunt-cut-button",
  resetId: "#blunt-reset-button",
  canvasId: "#blunt-animation-canvas",
  dnaId: "#blunt-dna-wrap",
  phaseId: "#blunt-phase-label",
  finalId: "#blunt-end-label",
  annotationId: "#blunt-annotation-text",
});

tryForm.addEventListener("submit", checkSequence);

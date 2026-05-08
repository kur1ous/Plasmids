(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LearningVisuals = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const animationCopy = {
    digestion: "Restriction enzyme opens the MCS",
    ligation: "DNA ligase seals the insert",
    transformation: "Electroporation moves plasmids into bacteria",
    selection: "Antibiotic selection keeps transformed cells",
    screening: "White colonies reveal recombinant plasmids",
    expression: "Promoter starts transcription and translation",
    placement: "Component locks into the plasmid map",
  };
  const animationDelays = {
    placement: 1800,
    default: 2600,
  };

  const replayDefaults = {
    gene: "The gene of interest is what encodes the needed protein.",
    enzyme: "Random cuts or the wrong enzyme would not create useful matching ends.",
    ligase: "Without ligase, DNA fragments do not form a stable recombinant plasmid.",
    transformation: "Expression cannot happen until bacteria take up the plasmid.",
    screening: "Blue colonies usually mean lacZ is intact and the plasmid is empty.",
    expression: "Protein production needs transcription first, then translation.",
    component: "Each plasmid feature has a specific role and location on this map.",
  };

  // Escape text before inserting into generated HTML.
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Return a compact inline replay panel for a wrong answer.
  function renderReplay(meta) {
    if (!meta) return "";
    const type = meta.visualType || "gene";
    const title = escapeHtml(meta.title || "What went wrong");
    const text = escapeHtml(meta.text || replayDefaults[type] || replayDefaults.gene);
    return `
      <div class="mistake-replay replay-${escapeHtml(type)}" aria-label="${title}">
        <div class="replay-scene" aria-hidden="true">
          <span class="replay-node replay-node-a"></span>
          <span class="replay-node replay-node-b"></span>
          <span class="replay-node replay-node-c"></span>
          <span class="replay-bar"></span>
        </div>
        <div>
          <h3>${title}</h3>
          <p>${text}</p>
        </div>
      </div>
    `;
  }

  // Return a pipeline animation panel for a correct cloning step.
  function renderStepAnimation(type) {
    const label = animationCopy[type];
    if (!label) return "";
    return `
      <div class="step-animation animation-${escapeHtml(type)}" aria-label="${escapeHtml(label)}">
        <div class="animation-stage" aria-hidden="true">
          <span class="stage-plasmid"></span>
          <span class="stage-insert"></span>
          <span class="stage-enzyme"></span>
          <span class="stage-cell"></span>
          <span class="stage-mrna"></span>
          <span class="stage-protein"></span>
          <span class="stage-colony stage-colony-white stage-colony-a"></span>
          <span class="stage-colony stage-colony-blue stage-colony-b"></span>
          <span class="stage-colony stage-colony-white stage-colony-c"></span>
        </div>
        <p>${escapeHtml(label)}</p>
      </div>
    `;
  }

  // Return how long the caller should keep a step animation visible.
  function getAnimationDelay(type) {
    return animationDelays[type] || animationDelays.default;
  }

  return { getAnimationDelay, renderReplay, renderStepAnimation };
});

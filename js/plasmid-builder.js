const components = [
  { id: "ori", name: "Origin of replication", angle: 270 },
  { id: "antibiotic", name: "Antibiotic resistance", angle: 18 },
  { id: "promoter", name: "Promoter", angle: 90 },
  { id: "mcs", name: "MCS", angle: 162 },
  { id: "lacz", name: "lacZ reporter", angle: 234 },
];

const pipelineSteps = [
  {
    title: "Digestion",
    question: "What opens the plasmid at the Multiple Cloning Site?",
    term: "Restriction enzymes recognise palindromic restriction sites and make sticky ends.",
    choices: ["Restriction enzyme", "DNA ligase", "RNA polymerase"],
    answer: "Restriction enzyme",
    animationType: "digestion",
    replay: { title: "The MCS stays closed", text: "Only a restriction enzyme cuts the palindromic site to open the plasmid for the insert.", visualType: "enzyme" },
  },
  {
    title: "Ligation",
    question: "What joins the HGH gene to the plasmid backbone?",
    term: "DNA ligase forms phosphodiester bonds between DNA fragments.",
    choices: ["DNA ligase", "X-gal", "Antibiotic"],
    answer: "DNA ligase",
    animationType: "ligation",
    replay: { title: "Insert not sealed", text: "Without DNA ligase, the HGH fragment cannot form stable phosphodiester bonds with the plasmid.", visualType: "ligase" },
  },
  {
    title: "Transformation",
    question: "Which process lets bacteria take up the plasmid?",
    term: "Transformation is uptake of foreign DNA; heat shock or electroporation can help.",
    choices: ["Transformation", "Translation", "Replication"],
    answer: "Transformation",
    animationType: "transformation",
    replay: { title: "Plasmid remains outside", text: "Bacteria must take up the recombinant plasmid before selection or expression can happen.", visualType: "transformation" },
  },
  {
    title: "Selection",
    question: "Why include an antibiotic resistance gene?",
    term: "A selectable marker lets transformed cells survive antibiotic exposure.",
    choices: ["To identify bacteria with plasmids", "To cut sticky ends", "To copy mRNA"],
    answer: "To identify bacteria with plasmids",
    animationType: "selection",
    replay: { title: "No selectable marker", text: "Antibiotic resistance helps separate bacteria that took up plasmids from those that did not.", visualType: "component" },
  },
  { title: "Blue-white screening", petri: true, animationType: "screening", replay: { title: "Wrong colony mix", text: "White colonies point to disrupted lacZ and recombinant plasmids; blue colonies usually have empty plasmids.", visualType: "screening" } },
  {
    title: "Expression",
    question: "What starts expression of the inserted HGH gene?",
    term: "The promoter is upstream of the gene and recruits RNA polymerase for transcription.",
    choices: ["Promoter", "lacZ", "Colony"],
    answer: "Promoter",
    animationType: "expression",
    replay: { title: "Expression does not start", text: "RNA polymerase needs the promoter upstream of the inserted HGH gene to begin transcription.", visualType: "expression" },
  },
];

const state = { selected: null, placed: new Set(), placing: null, activeStep: 0, unlocked: 0, answered: new Set(), selectedColonies: new Set(), pendingStep: false };
const dom = {
  svg: document.querySelector("#plasmid-svg"),
  chips: document.querySelector("#component-list"),
  message: document.querySelector("#builder-message"),
  callout: document.querySelector("#mcs-callout"),
  pipeline: document.querySelector("#pipeline"),
  tabs: document.querySelector("#pipeline-tabs"),
  content: document.querySelector("#pipeline-content"),
};

// Convert polar coordinates into an SVG point.
function polarToCartesian(cx, cy, r, angle) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(radians), y: cy + r * Math.sin(radians) };
}

// Build a circular arc path for a plasmid component slot.
function arcPath(angle) {
  const start = polarToCartesian(150, 150, 95, angle - 32);
  const end = polarToCartesian(150, 150, 95, angle + 32);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A 95 95 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

// Render plasmid SVG slots and labels.
function renderPlasmid() {
  dom.svg.innerHTML = '<circle cx="150" cy="150" r="58" fill="none" stroke="currentColor" stroke-width="2" opacity="0.3"></circle>';
  components.forEach((component) => {
    const hitPoint = polarToCartesian(150, 150, 95, component.angle);
    const hit = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    hit.setAttribute("cx", hitPoint.x.toFixed(2));
    hit.setAttribute("cy", hitPoint.y.toFixed(2));
    hit.setAttribute("r", "42");
    hit.setAttribute("class", "slot-hit");
    hit.dataset.component = component.id;
    hit.setAttribute("role", "button");
    hit.setAttribute("tabindex", "0");
    hit.setAttribute("aria-label", `${component.name} slot`);
    hit.addEventListener("click", () => place(component.id));
    hit.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        place(component.id);
      }
    });
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", arcPath(component.angle));
    path.setAttribute("class", `slot ${state.placed.has(component.id) ? "placed" : ""} ${state.placing === component.id ? "placing" : ""}`);
    path.dataset.component = component.id;
    path.setAttribute("aria-hidden", "true");
    dom.svg.append(hit);
    dom.svg.append(path);
  });
}

// Render selectable component chips.
function renderChips() {
  dom.chips.innerHTML = "";
  components.forEach((component) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = component.name;
    button.className = `component-chip ${state.selected === component.id ? "selected" : ""} ${state.placed.has(component.id) ? "placed" : ""}`;
    button.disabled = state.placed.has(component.id) || Boolean(state.placing);
    button.addEventListener("click", () => {
      state.selected = component.id;
      renderChips();
    });
    dom.chips.append(button);
  });
}

// Place the selected component in a matching plasmid slot.
function place(slotId) {
  if (state.placing) return;
  if (!state.selected) {
    setBuilderMessage("Select a component first.", "error", { title: "No component selected", text: "Pick a plasmid feature before choosing a slot.", visualType: "component" });
    return;
  }
  if (state.selected !== slotId) {
    setBuilderMessage("That component belongs in a different plasmid slot.", "error", { title: "Feature mismatch", text: "Each plasmid feature has a specific role, so it needs the matching slot on the map.", visualType: "component" });
    return;
  }
  state.placing = slotId;
  setBuilderMessage("Component is moving into the plasmid map.", "success", null, window.LearningVisuals.renderStepAnimation("placement"));
  renderAll();
  setTimeout(() => {
    state.placed.add(slotId);
    state.selected = null;
    state.placing = null;
    setBuilderMessage("Component placed. Keep assembling the plasmid.", "success");
    if (slotId === "mcs") renderMcsCallout();
    if (state.placed.size === components.length) unlockPipeline();
    renderAll();
  }, window.LearningVisuals.getAnimationDelay("placement"));
}

// Update builder feedback styling and text.
function setBuilderMessage(text, type, replay, animation) {
  dom.message.className = `status-message ${type || ""}`;
  dom.message.innerHTML = `<p>${text}</p>${replay ? window.LearningVisuals.renderReplay(replay) : ""}${animation || ""}`;
}

// Show the integration link after the MCS is placed.
function renderMcsCallout() {
  dom.callout.innerHTML = '<div class="callout">Want to see how restriction enzymes work? <a href="restriction-enzyme.html">Open the animation</a>.</div>';
}

// Unlock the second phase.
function unlockPipeline() {
  dom.pipeline.hidden = false;
  setBuilderMessage("Plasmid complete. The cloning simulator is unlocked.", "success");
  renderPipeline();
}

// Render pipeline tabs and active step content.
function renderPipeline() {
  dom.tabs.innerHTML = "";
  pipelineSteps.forEach((step, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = step.title;
    tab.disabled = index > state.unlocked;
    tab.className = index === state.activeStep ? "active" : "";
    tab.addEventListener("click", () => {
      state.activeStep = index;
      renderPipeline();
    });
    dom.tabs.append(tab);
  });
  renderPipelineContent();
}

// Render a question step or the petri dish interaction.
function renderPipelineContent() {
  const step = pipelineSteps[state.activeStep];
  if (step.petri) {
    renderPetriStep();
    return;
  }
  dom.content.innerHTML = `<h3>${step.question}</h3><div class="choice-list"></div><p class="muted">${step.term}</p><div id="pipeline-feedback"></div>`;
  const list = dom.content.querySelector(".choice-list");
  step.choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.textContent = choice;
    button.disabled = state.answered.has(state.activeStep);
    button.addEventListener("click", () => answerPipeline(choice === step.answer));
    list.append(button);
  });
}

// Score a regular pipeline question.
function answerPipeline(correct) {
  if (state.pendingStep) return;
  const step = pipelineSteps[state.activeStep];
  const feedback = document.querySelector("#pipeline-feedback");
  if (!correct) {
    feedback.innerHTML = `<div class="feedback error"><p>Try that step again before moving on.</p>${window.LearningVisuals.renderReplay(step.replay)}</div>`;
    return;
  }
  state.pendingStep = true;
  dom.content.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  feedback.innerHTML = `<div class="feedback success"><p>Correct. Watch the step happen.</p>${window.LearningVisuals.renderStepAnimation(step.animationType)}</div>`;
  setTimeout(completePipelineStep, window.LearningVisuals.getAnimationDelay(step.animationType));
}

// Render blue-white screening colony selection.
function renderPetriStep() {
  const colonies = ["white", "blue", "white", "white", "blue", "blue", "white", "blue", "white"];
  dom.content.innerHTML = `
    <h3>Select all white recombinant colonies, then submit.</h3>
    <div class="petri" aria-label="Petri dish"></div>
    <button type="button" id="submit-colonies">Submit colonies</button>
    <div id="pipeline-feedback"></div>
  `;
  const dish = dom.content.querySelector(".petri");
  colonies.forEach((type, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `colony ${type} ${state.selectedColonies.has(index) ? "selected" : ""}`;
    button.setAttribute("aria-label", `${type} colony ${index + 1}`);
    button.addEventListener("click", () => {
      if (state.selectedColonies.has(index)) state.selectedColonies.delete(index);
      else state.selectedColonies.add(index);
      renderPetriStep();
    });
    dish.append(button);
  });
  document.querySelector("#submit-colonies").addEventListener("click", () => {
    if (state.pendingStep) return;
    const correct = colonies.every((type, index) => (type === "white") === state.selectedColonies.has(index));
    const feedback = document.querySelector("#pipeline-feedback");
    if (!correct) {
      feedback.innerHTML = `<div class="feedback error"><p>Select only the white colonies. Blue colonies usually contain empty plasmids.</p>${window.LearningVisuals.renderReplay(pipelineSteps[state.activeStep].replay)}</div>`;
      return;
    }
    state.pendingStep = true;
    feedback.innerHTML = `<div class="feedback success"><p>Correct. White colonies contain disrupted lacZ and recombinant plasmids.</p>${window.LearningVisuals.renderStepAnimation("screening")}</div>`;
    setTimeout(completePipelineStep, window.LearningVisuals.getAnimationDelay("screening"));
  });
}

// Unlock the next pipeline step.
function completePipelineStep() {
  state.answered.add(state.activeStep);
  state.unlocked = Math.max(state.unlocked, state.activeStep + 1);
  state.pendingStep = false;
  if (state.activeStep < pipelineSteps.length - 1) state.activeStep += 1;
  renderPipeline();
}

// Render all phase-one builder elements.
function renderAll() {
  renderPlasmid();
  renderChips();
}

renderAll();

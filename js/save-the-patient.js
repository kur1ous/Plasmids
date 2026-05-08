const steps = [
  {
    label: "Step 1 of 6",
    title: "Identify the gene of interest",
    text: "The patient has growth hormone deficiency. Which DNA sequence should the team clone into the plasmid?",
    term: "Gene of Interest",
    choices: [
      { text: "The human growth hormone gene", correct: true },
      { text: "The lacZ reporter gene", correct: false, replay: { title: "Reporter instead of treatment", text: "lacZ helps identify recombinant colonies, but it does not encode the HGH medicine.", visualType: "gene" } },
      { text: "An antibiotic resistance gene", correct: false, replay: { title: "Marker instead of medicine", text: "Antibiotic resistance helps select bacteria with plasmids, but it does not treat growth hormone deficiency.", visualType: "gene" } },
    ],
    feedback_correct: "Correct. The HGH gene is the gene of interest because it encodes the protein the patient needs.",
    feedback_wrong: "The treatment needs the HGH gene. Other plasmid features help with cloning or screening, but they do not produce the medicine.",
  },
  {
    label: "Step 2 of 6",
    title: "Open the plasmid with restriction enzymes",
    text: "How should scientists cut the plasmid so the HGH gene can be inserted into the MCS?",
    term: "Restriction Site",
    choices: [
      { text: "Use a restriction enzyme that recognises a palindromic site and makes sticky ends", correct: true },
      { text: "Randomly tear the plasmid anywhere along the circle", correct: false, replay: { title: "Unusable DNA ends", text: "Random breaks would not create predictable matching ends for the HGH insert.", visualType: "enzyme" } },
      { text: "Use RNA polymerase to copy the plasmid first", correct: false, replay: { title: "Wrong enzyme stage", text: "RNA polymerase transcribes genes later; it does not open plasmids for cloning.", visualType: "enzyme" } },
    ],
    feedback_correct: "Correct. Restriction enzymes cut specific palindromic restriction sites, often inside the Multiple Cloning Site.",
    feedback_wrong: "Restriction enzymes are used because they recognise specific palindromic sites and cut in predictable staggered positions.",
    learnMore: true,
  },
  {
    label: "Step 3 of 6",
    title: "Join DNA fragments",
    text: "The HGH gene and plasmid have compatible sticky ends. Which enzyme seals them into recombinant DNA?",
    term: "DNA Ligase",
    choices: [
      { text: "DNA ligase forms phosphodiester bonds", correct: true },
      { text: "Beta-galactosidase cleaves X-gal", correct: false, replay: { title: "Screening, not sealing", text: "Beta-galactosidase helps turn colonies blue; it does not join DNA fragments.", visualType: "ligase" } },
      { text: "An antibiotic kills every transformed cell", correct: false, replay: { title: "Selection too early", text: "Antibiotic selection happens after transformation, not during ligation.", visualType: "ligase" } },
    ],
    feedback_correct: "Correct. DNA ligase forms phosphodiester bonds to join the inserted gene to the plasmid.",
    feedback_wrong: "DNA ligase is the enzyme that glues DNA fragments together by forming phosphodiester bonds.",
  },
  {
    label: "Step 4 of 6",
    title: "Transform bacteria",
    text: "How can the recombinant plasmid enter competent bacterial cells?",
    term: "Transformation",
    choices: [
      { text: "Electroporation uses electric pulses to create temporary pores", correct: true },
      { text: "Translation pulls plasmids into the ribosome", correct: false, replay: { title: "Ribosomes do not import plasmids", text: "Translation builds protein from mRNA after the plasmid is already inside the cell.", visualType: "transformation" } },
      { text: "The promoter pushes plasmids through the membrane", correct: false, replay: { title: "Promoters control transcription", text: "A promoter recruits RNA polymerase; it does not move DNA into bacteria.", visualType: "transformation" } },
    ],
    feedback_correct: "Correct. Transformation is uptake of foreign DNA; electroporation can help plasmids enter cells.",
    feedback_wrong: "Transformation means bacterial uptake of foreign DNA. Electroporation is one method that creates temporary pores.",
  },
  {
    label: "Step 5 of 6",
    title: "Screen colonies",
    text: "On plates with X-gal, which colonies most likely contain plasmids disrupted by the HGH insert?",
    term: "Blue-White Screening",
    choices: [
      { text: "White colonies, because disrupted lacZ does not produce beta-galactosidase", correct: true },
      { text: "Blue colonies, because intact lacZ means the insert is present", correct: false, replay: { title: "Blue means lacZ still works", text: "Blue colonies usually have intact lacZ, which points to empty plasmids rather than recombinant ones.", visualType: "screening" } },
      { text: "No colonies, because recombinant DNA cannot replicate", correct: false, replay: { title: "Recombinant plasmids can replicate", text: "The origin of replication lets plasmids copy independently inside bacteria.", visualType: "screening" } },
    ],
    feedback_correct: "Correct. White colonies usually contain recombinant plasmids because the insert disrupts lacZ.",
    feedback_wrong: "Blue colonies usually have intact lacZ and empty plasmids. White colonies point to disrupted lacZ and recombinant plasmids.",
  },
  {
    label: "Step 6 of 6",
    title: "Express the protein",
    text: "Once bacteria carry the HGH plasmid, what sequence of events produces the medicine?",
    term: "Expression",
    choices: [
      { text: "The promoter recruits RNA polymerase for transcription, then translation builds HGH protein", correct: true },
      { text: "The origin of replication directly folds HGH protein", correct: false, replay: { title: "Replication is not expression", text: "The origin starts plasmid copying; transcription and translation produce HGH protein.", visualType: "expression" } },
      { text: "Restriction enzymes translate mRNA into HGH", correct: false, replay: { title: "Restriction enzymes cut DNA", text: "Restriction enzymes cut DNA at cloning sites; ribosomes translate mRNA into protein.", visualType: "expression" } },
    ],
    feedback_correct: "Correct. The promoter starts transcription, and translation uses the mRNA template to build HGH.",
    feedback_wrong: "The promoter is upstream of the inserted gene. RNA polymerase begins transcription there before translation builds protein.",
  },
];

const state = { currentStep: 0, score: 0, answered: false };
const dom = {
  progress: document.querySelector("#progress"),
  label: document.querySelector("#step-label"),
  title: document.querySelector("#step-title"),
  text: document.querySelector("#step-text"),
  choices: document.querySelector("#choices"),
  feedback: document.querySelector("#feedback"),
  score: document.querySelector("#score"),
  terms: document.querySelector("#terms"),
};

// Shuffle answer choices on each render.
function shuffled(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

// Render the current game step or the final result.
function render() {
  if (state.currentStep >= steps.length) {
    renderEnd();
    return;
  }
  const step = steps[state.currentStep];
  state.answered = false;
  dom.label.textContent = step.label;
  dom.title.textContent = step.title;
  dom.text.textContent = step.text;
  dom.feedback.innerHTML = "";
  renderProgress();
  renderTerms();
  dom.choices.innerHTML = "";
  shuffled(step.choices).forEach((choice) => {
    const button = document.createElement("button");
    button.className = "choice";
    button.type = "button";
    button.textContent = choice.text;
    button.addEventListener("click", () => answer(button, choice, step));
    dom.choices.append(button);
  });
  dom.score.textContent = `${state.score} points`;
}

// Render top progress dots.
function renderProgress() {
  dom.progress.innerHTML = steps
    .map((_, index) => `<span class="dot ${index < state.currentStep ? "done" : index === state.currentStep ? "active" : ""}"></span>`)
    .join("");
}

// Render key terms already encountered.
function renderTerms() {
  dom.terms.innerHTML = steps
    .slice(0, state.currentStep)
    .map((step) => `<span class="pill">${step.term}</span>`)
    .join("");
}

// Score an answer and show feedback.
function answer(button, choice, step) {
  if (state.answered) return;
  state.answered = true;
  if (choice.correct) state.score += 100;
  [...dom.choices.children].forEach((child) => {
    child.disabled = true;
    const matching = step.choices.find((item) => item.text === child.textContent);
    child.classList.add(matching.correct ? "correct" : "wrong");
  });
  const learnLink = step.learnMore ? `<p><a href="restriction-enzyme.html">Learn more - Restriction enzyme animation</a></p>` : "";
  const replay = choice.correct ? "" : window.LearningVisuals.renderReplay(choice.replay);
  dom.feedback.innerHTML = `
    <div class="feedback ${choice.correct ? "success" : "error"}">
      <p>${choice.correct ? step.feedback_correct : step.feedback_wrong}</p>
      ${replay}
      ${learnLink}
      <button type="button" id="next-step">${state.currentStep === steps.length - 1 ? "Finish case" : "Next step"}</button>
    </div>
  `;
  dom.score.textContent = `${state.score} points`;
  document.querySelector("#next-step").addEventListener("click", () => {
    state.currentStep += 1;
    render();
  });
}

// Render the final outcome and covered terms.
function renderEnd() {
  const percent = Math.round((state.score / (steps.length * 100)) * 100);
  const outcome = percent >= 80 ? "The recombinant HGH pipeline is ready for review." : "The case needs another pass through the cloning decisions.";
  dom.progress.innerHTML = steps.map(() => '<span class="dot done"></span>').join("");
  dom.label.textContent = "Case complete";
  dom.title.textContent = `${percent}% treatment readiness`;
  dom.text.textContent = outcome;
  dom.choices.innerHTML = "";
  dom.feedback.innerHTML = '<button type="button" id="restart">Restart case</button>';
  dom.score.textContent = `${state.score} points`;
  dom.terms.innerHTML = steps.map((step) => `<span class="pill">${step.term}</span>`).join("");
  document.querySelector("#restart").addEventListener("click", () => {
    state.currentStep = 0;
    state.score = 0;
    render();
  });
}

render();

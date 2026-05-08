const assert = require("node:assert/strict");

const { getAnimationDelay, renderReplay, renderStepAnimation } = require("../js/learning-visuals.js");

const replay = renderReplay({
  title: "Wrong molecule",
  text: "The plasmid still cannot make HGH.",
  visualType: "gene",
});

assert.match(replay, /mistake-replay/);
assert.match(replay, /replay-gene/);
assert.match(replay, /Wrong molecule/);
assert.match(replay, /The plasmid still cannot make HGH\./);

const digestion = renderStepAnimation("digestion");
assert.match(digestion, /step-animation/);
assert.match(digestion, /animation-digestion/);
assert.match(digestion, /Restriction enzyme opens the MCS/);

const screening = renderStepAnimation("screening");
assert.match(screening, /stage-colony-white/);
assert.match(screening, /stage-colony-blue/);

assert.equal(getAnimationDelay("placement"), 1800);
assert.equal(getAnimationDelay("digestion"), 2600);
assert.equal(getAnimationDelay("screening"), 2600);

const unknown = renderStepAnimation("unknown");
assert.equal(unknown, "");
assert.equal(getAnimationDelay("unknown"), 2600);

console.log("learning visual tests passed");

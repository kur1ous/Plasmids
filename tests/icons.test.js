const assert = require("node:assert/strict");

const { getIcon, icons } = require("../js/icons.js");

assert.match(getIcon("plasmid"), /<svg/);
assert.match(getIcon("patient"), /viewBox="0 0 24 24"/);
assert.match(getIcon("arrow"), /aria-hidden="true"/);
assert.equal(getIcon("missing"), "");
assert.ok(Object.keys(icons).length >= 8);

console.log("icon tests passed");

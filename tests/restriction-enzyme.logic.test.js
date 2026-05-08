const assert = require("node:assert/strict");

const {
  reverseComplement,
  isPalindrome,
  getEnzymeConfig,
  buildSequenceRows,
} = require("../js/restriction-enzyme.logic.js");

assert.equal(reverseComplement("GAATTC"), "GAATTC");
assert.equal(reverseComplement("ggatcc"), "GGATCC");
assert.equal(reverseComplement("CATGGAATTCGTAC"), "GTACGAATTCCATG");
assert.equal(isPalindrome("AAGCTT"), true);
assert.equal(isPalindrome("GATTAC"), false);
assert.equal(isPalindrome("GAXTTC"), false);

const eco = getEnzymeConfig("EcoRI");
assert.equal(eco.site, "GAATTC");
assert.equal(eco.topCutAfter, 1);
assert.equal(eco.bottomCutAfter, 5);
assert.equal(eco.cutStyle, "sticky");

const sma = getEnzymeConfig("SmaI");
assert.equal(sma.site, "CCCGGG");
assert.equal(sma.topCutAfter, 3);
assert.equal(sma.bottomCutAfter, 3);
assert.equal(sma.cutStyle, "blunt");

const rows = buildSequenceRows("BamHI");
assert.deepEqual(rows.top.slice(4, 10), ["G", "G", "A", "T", "C", "C"]);
assert.deepEqual(rows.bottom.slice(4, 10), ["C", "C", "T", "A", "G", "G"]);
assert.equal(rows.siteStart, 4);
assert.equal(rows.siteEnd, 9);

const bluntRows = buildSequenceRows("SmaI");
assert.deepEqual(bluntRows.top.slice(4, 10), ["C", "C", "C", "G", "G", "G"]);
assert.deepEqual(bluntRows.bottom.slice(4, 10), ["G", "G", "G", "C", "C", "C"]);
assert.equal(bluntRows.enzyme.cutStyle, "blunt");

console.log("restriction-enzyme logic tests passed");

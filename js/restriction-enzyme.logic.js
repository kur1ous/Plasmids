(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.RestrictionLogic = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const ENZYMES = {
    EcoRI: { site: "GAATTC", topCutAfter: 1, bottomCutAfter: 5, cutStyle: "sticky" },
    BamHI: { site: "GGATCC", topCutAfter: 1, bottomCutAfter: 5, cutStyle: "sticky" },
    HindIII: { site: "AAGCTT", topCutAfter: 1, bottomCutAfter: 5, cutStyle: "sticky" },
    SmaI: { site: "CCCGGG", topCutAfter: 3, bottomCutAfter: 3, cutStyle: "blunt" },
  };
  const FLANK_LEFT = "CATG";
  const FLANK_RIGHT = "GTAC";
  const COMP = { A: "T", T: "A", G: "C", C: "G" };

  // Return the reverse complement for a DNA sequence.
  function reverseComplement(seq) {
    return String(seq)
      .toUpperCase()
      .split("")
      .reverse()
      .map((base) => COMP[base] || "?")
      .join("");
  }

  // Check whether a sequence reads the same as its reverse complement.
  function isPalindrome(seq) {
    const normalized = String(seq).toUpperCase();
    return /^[ACGT]+$/.test(normalized) && normalized === reverseComplement(normalized);
  }

  // Fetch a supported enzyme configuration.
  function getEnzymeConfig(name) {
    return ENZYMES[name] || ENZYMES.EcoRI;
  }

  // Build the displayed top and bottom DNA strands for an enzyme.
  function buildSequenceRows(name) {
    const enzyme = getEnzymeConfig(name);
    const top = `${FLANK_LEFT}${enzyme.site}${FLANK_RIGHT}`.split("");
    const bottom = top.map((base) => COMP[base]);
    return {
      top,
      bottom,
      siteStart: FLANK_LEFT.length,
      siteEnd: FLANK_LEFT.length + enzyme.site.length - 1,
      enzyme,
    };
  }

  return { reverseComplement, isPalindrome, getEnzymeConfig, buildSequenceRows };
});

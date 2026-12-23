module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  output: "_site/assets/css/",
  skippedContentGlobs: ["_site/assets/**/*.html"],
  // Keep every rule: _sass/_site.scss has nothing unused worth removing, and PurgeCSS
  // wrongly drops selectors such as ":focus-visible" and ":is(…)".
  blocklist: [],
  safelist: { standard: [/.*/, ":focus-visible", ":is"], deep: [/.*/], greedy: [/.*/] },
};

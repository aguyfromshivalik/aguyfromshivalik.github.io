/*
 * Plays the roaming trajectory drawn in _includes/roaming_trajectory.svg: as a picture with a pause button on Home,
 * and with the time track and the words on Animations (_includes/roaming_player.liquid).
 * The atom positions are already in the drawing (one path step = 2 fs), so nothing is simulated or loaded here.
 */
(function () {
  "use strict";
  var root = document.querySelector("[data-roaming-player]");
  if (!root) return;
  var plot = root.querySelector("[data-roaming]");
  var controls = root.querySelector("[data-roaming-controls]");
  if (!plot || !controls) return;

  var STEP = 0.002; // ps per path step
  var PS_PER_SECOND = 0.13;
  // Read from the distances: when H first comes within 5 bohr of Li+, and when the last H-H encounter begins.
  var STAGES = [
    [0, "A hydrogen atom flies in towards LiH\u207a."],
    [0.28, "It has arrived, but there is no H\u2082 yet. Both hydrogen atoms roam around Li\u207a."],
    [1.3, "The two hydrogen atoms meet, and part again."],
    [1.36, "Still roaming."],
    [2.89, "They meet again and this time stay together: H\u2082 leaves, and Li\u207a recoils."],
  ];

  var button = controls.querySelector("button");
  var slider = controls.querySelector("input");
  var time = controls.querySelector("[data-roaming-time]");
  var stage = root.querySelector("[data-roaming-stage]");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  var atoms = Array.prototype.map.call(plot.querySelectorAll("[data-atom]"), function (trail) {
    var d = trail.getAttribute("d");
    var ghost = trail.cloneNode(false);
    ghost.removeAttribute("data-atom");
    ghost.classList.add("ghost");
    plot.insertBefore(ghost, plot.querySelector(".trail"));
    // points: position at each step. ends: length of the path text up to that step.
    var start = /^M(-?\d+) (-?\d+)l/.exec(d);
    var x = +start[1];
    var y = +start[2];
    var points = [[x, y]];
    var ends = [start[0].length - 1];
    var pair = /(-?\d+) (-?\d+)/g;
    var match;
    pair.lastIndex = start[0].length;
    while ((match = pair.exec(d))) {
      x += +match[1];
      y += +match[2];
      points.push([x, y]);
      ends.push(pair.lastIndex);
    }
    return { trail: trail, d: d, points: points, ends: ends, dot: plot.querySelector('[data-dot="' + trail.getAttribute("data-atom") + '"]') };
  });

  var last = atoms[0].points.length - 1;
  var at = last;
  var playing = false;
  var visible = false;
  var started = false;
  var frame = 0;
  var before = 0;
  if (slider) slider.max = last;

  // The track is the H-H distance itself, from the same positions.
  var distances = atoms[0].points.map(function (p, k) {
    var other = atoms[1].points[k];
    return Math.hypot(p[0] - other[0], p[1] - other[1]);
  });
  var most = Math.max.apply(null, distances);
  var curve = distances
    .map(function (r, k) {
      return (k ? "L" : "M") + ((1000 * k) / last).toFixed(1) + " " + (96 - (92 * r) / most).toFixed(1);
    })
    .join("");
  controls.querySelectorAll("[data-roaming-curve]").forEach(function (path) {
    path.setAttribute("d", curve);
  });

  function draw() {
    var k = Math.round(at);
    atoms.forEach(function (atom) {
      atom.trail.setAttribute("d", atom.d.slice(0, atom.ends[k]));
      atom.dot.setAttribute("transform", "translate(" + atom.points[k].join(" ") + ")");
    });
    if (!slider) return;
    var ps = k * STEP;
    var words = "";
    STAGES.forEach(function (item) {
      if (ps >= item[0]) words = item[1];
    });
    if (stage.textContent !== words) stage.textContent = words;
    time.textContent = ps.toFixed(2) + " ps";
    slider.value = k;
    controls.style.setProperty("--done", k / last);
    controls.style.setProperty("--height", distances[k] / most);
    slider.setAttribute("aria-valuetext", ps.toFixed(2) + " picoseconds. " + words);
  }

  function label() {
    button.setAttribute("aria-label", playing ? "Pause" : at >= last ? "Play again" : "Play");
    button.classList.toggle("is-playing", playing);
  }

  function tick(now) {
    frame = 0;
    // The frame time can be slightly earlier than the click that started it, so never step backwards.
    at = Math.min(last, at + (Math.max(0, Math.min(100, now - before)) / 1000) * (PS_PER_SECOND / STEP));
    before = now;
    draw();
    if (at >= last) playing = false;
    label();
    wake();
  }

  function wake() {
    if (!frame && playing && visible) frame = requestAnimationFrame(tick);
  }

  function play() {
    if (at >= last) at = 0;
    playing = true;
    started = true;
    before = performance.now();
    label();
    wake();
  }

  function pause() {
    playing = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    label();
  }

  button.addEventListener("click", function () {
    if (playing) pause();
    else play();
  });
  if (slider) {
    slider.addEventListener("input", function () {
      started = true;
      at = +slider.value;
      pause();
      draw();
    });
  }

  // Plays once by itself when it comes into view, unless the visitor prefers less motion.
  new IntersectionObserver(
    function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      before = performance.now();
      if (visible && !started && !calm.matches) play();
      else wake();
    },
    { threshold: 0.5 }
  ).observe(plot);

  controls.hidden = false;
  draw();
  label();
})();

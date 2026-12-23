/*
 * Where the H2 goes after H + LiH+ -> H2 + Li+: _includes/directions_player.liquid on the Animations page.
 *
 * The numbers come from Figure 3.18 of the PhD thesis (assets/pdf/thesis.pdf, page 79): differential cross sections of
 * direct and indirect trajectories at eight collision energies, read from the vector curves in the PDF. Each was multiplied
 * by sin(angle), to go from "per solid angle" to "how many", and added up in steps of 5 degrees. As a check, the share of
 * direct collisions they give agrees with Figure 3.15.
 *
 * Drawing choices: the dots follow these numbers, they are not single trajectories. The angle around the line of flight
 * is random, all H2 move equally fast, and the small loops only say that an indirect collision takes longer.
 */
(function () {
  "use strict";
  // Out of 10000 reactions, how many send H2 between 0-5, 5-10, ... 175-180 degrees. 0 is the way H was travelling.
  var DATA = [
    { energy: 0.005, direct: [14,38,54,67,73,80,87,93,99,99,96,97,99,94,98,96,96,94,95,93,88,87,84,81,73,70,62,57,53,46,40,34,27,20,12,4], indirect: [47,99,137,170,192,215,231,245,259,266,276,281,286,283,283,282,280,276,273,269,262,258,245,245,238,229,217,207,190,170,159,138,116,88,60,25] },
    { energy: 0.04, direct: [24,58,81,102,111,120,133,135,134,134,131,132,130,134,130,125,127,124,116,120,118,112,110,102,95,86,85,74,64,59,47,45,38,27,20,7], indirect: [40,98,143,167,192,213,221,236,238,234,238,239,237,229,234,228,221,223,217,216,206,205,204,197,196,193,192,193,177,170,159,140,125,96,67,24] },
    { energy: 0.08, direct: [32,79,119,149,170,174,174,176,174,178,162,152,140,136,135,127,131,128,123,130,129,120,117,111,109,98,90,82,76,67,60,51,39,28,19,7], indirect: [41,106,148,185,200,215,221,224,212,222,214,213,203,200,191,189,188,182,182,183,178,178,173,173,171,169,169,161,164,155,147,133,118,96,70,30] },
    { energy: 0.14, direct: [63,159,231,266,277,275,255,240,226,210,200,183,175,167,171,168,179,170,161,170,170,166,156,149,142,138,117,109,100,89,74,64,49,36,22,8], indirect: [40,85,110,133,144,154,154,159,166,156,145,151,145,145,154,153,142,147,141,142,141,132,121,127,121,119,116,119,112,108,108,101,101,87,60,27] },
    { energy: 0.25, direct: [142,354,459,469,433,408,354,316,281,254,230,260,238,251,249,234,242,241,246,259,259,255,264,230,241,217,219,193,170,143,126,101,86,57,33,12], indirect: [14,24,40,37,42,44,48,60,70,74,74,72,72,62,58,56,51,41,42,37,39,36,32,35,33,30,29,32,28,34,31,26,25,23,20,5] },
    { energy: 0.45, direct: [166,394,386,331,326,306,245,236,236,234,242,256,299,285,292,284,289,316,327,346,355,357,379,389,362,335,304,296,245,222,196,153,133,85,56,14], indirect: [0,2,2,8,4,4,6,8,5,6,8,10,6,7,10,12,10,9,12,9,14,7,17,13,17,13,17,15,12,10,15,10,8,7,4,2] },
    { energy: 0.65, direct: [111,244,295,321,306,299,264,248,241,250,256,294,265,296,291,312,353,362,385,391,393,391,370,366,372,342,336,315,277,263,212,177,147,99,67,23], indirect: [0,1,0,1,0,0,1,0,1,0,0,1,1,3,1,1,3,3,5,5,3,7,6,8,5,5,1,2,2,0,2,0,1,0,0,0] },
    { energy: 0.75, direct: [92,190,278,318,345,303,254,246,229,287,269,249,257,280,268,314,326,350,397,390,398,415,399,389,357,367,364,335,301,264,221,180,159,95,75,23], indirect: [0,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,1,0,1,3,2,2,1,1,0,0,2,0,0,0,0,0,0,0,0,0] }
  ];
  var DOTS = 600;
  var SECONDS = 5; // for each energy
  var SPAN = 100; // slider units for each energy

  var root = document.querySelector("[data-directions]");
  if (!root) return;
  var canvas = root.querySelector("canvas");
  var controls = root.querySelector("[data-controls]");
  var button = controls.querySelector("button");
  var slider = controls.querySelector("input");
  var readout = controls.querySelector("[data-energy]");
  var stage = root.querySelector("[data-words]");
  var pen = canvas.getContext("2d");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var end = DATA.length * SPAN;

  // The same "random" numbers on every visit, so scrubbing back shows the same dots.
  var seed = 7;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  // View: H flies to the right and a little towards the reader. Each vector is [right, up, towards the reader].
  function unit(v) {
    var n = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / n, v[1] / n, v[2] / n];
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  var ahead = unit([0.64, -0.12, 0.76]);
  var side = unit(cross(ahead, [0, 1, 0]));
  var up = cross(side, ahead);
  function direction(angle, around) {
    var c = Math.cos(angle);
    var a = Math.sin(angle) * Math.cos(around);
    var b = Math.sin(angle) * Math.sin(around);
    return [0, 1, 2].map(function (i) {
      return c * ahead[i] + a * side[i] + b * up[i];
    });
  }

  function sum(list) {
    return list.reduce(function (a, b) {
      return a + b;
    }, 0);
  }

  DATA.forEach(function (item) {
    var bins = item.direct.concat(item.indirect);
    var all = sum(bins);
    var steps = item.direct.length;
    item.share = sum(item.direct) / all;
    item.near = (sum(item.direct.slice(0, 6)) + sum(item.indirect.slice(0, 6))) / all;
    // Evenly spaced places in the running total, so the dots match the numbers and not just on average.
    var dots = [];
    var bin = 0;
    var before = 0;
    for (var n = 0; n < DOTS; n++) {
      var place = ((n + 0.5) / DOTS) * all;
      while (place > before + bins[bin]) before += bins[bin++];
      var angle = (((bin % steps) + (place - before) / bins[bin]) * 5 * Math.PI) / 180;
      dots.push({ to: direction(angle, 2 * Math.PI * random()), direct: bin < steps, turn: 2 * Math.PI * random(), order: random() });
    }
    dots.sort(function (a, b) {
      return a.order - b.order;
    });
    // The first ones come one by one, the rest faster and faster. Times are shares of this energy's turn.
    dots.forEach(function (dot, n) {
      // Once they come fast, only some are drawn on the way in, or they would merge into a bar.
      dot.seen = n < 12 || n % 8 === 0;
      dot.start = 0.62 * Math.pow(n / DOTS, 0.45);
    });
    item.dots = dots;
  });

  var IN = 0.07; // H flies in
  var LOOP = 0.09; // an indirect collision lingers
  var OUT = 0.1; // H2 flies out

  var at = 4.9 * SPAN; // before it plays: all the dots at 0.25 eV
  var playing = false;
  var visible = false;
  var started = false;
  var frame = 0;
  var last = 0;
  var width = 0;
  var height = 0;
  var colour = {};

  function current() {
    return Math.min(DATA.length - 1, Math.floor(at / SPAN));
  }

  function draw() {
    var index = current();
    var item = DATA[index];
    var t = at / SPAN - index;
    if (at >= end) t = 1;
    var small = width < 520;
    var R = Math.min(height * 0.44, width * (small ? 0.36 : 0.32));
    var X = width * (small ? 0.54 : 0.55);
    var Y = height / 2;
    var size = small ? 1.7 : 2.3;
    var word = (small ? 13 : 15) + "px " + colour.font;

    function dotAt(v, r, radius, fill, alpha) {
      pen.globalAlpha = alpha;
      pen.fillStyle = fill;
      pen.beginPath();
      pen.arc(X + v[0] * R * r, Y - v[1] * R * r, radius, 0, 2 * Math.PI);
      pen.fill();
    }
    function ring(angle, back) {
      pen.beginPath();
      for (var k = 0; k <= 60; k++) {
        var v = direction(back ? Math.PI - angle : angle, (k / 60) * 2 * Math.PI);
        pen.lineTo(X + v[0] * R, Y - v[1] * R);
      }
      pen.stroke();
    }

    pen.clearRect(0, 0, width, height);
    pen.globalAlpha = 1;
    pen.lineWidth = 1;
    pen.fillStyle = colour.wash;
    pen.strokeStyle = colour.rule;
    pen.beginPath();
    pen.arc(X, Y, R, 0, 2 * Math.PI);
    pen.fill();
    pen.stroke();

    var flying = [];
    item.dots.forEach(function (dot) {
      var fill = dot.direct ? colour.accent : colour.second;
      var age = t - dot.start - IN;
      if (!dot.direct) age -= LOOP;
      if (t >= 1 || age >= OUT) {
        // On the far side of the sphere the dots are fainter.
        var near = (dot.to[2] + 1) / 2;
        dotAt(dot.to, 1, size * (0.75 + 0.35 * near), fill, 0.1 + 0.85 * near * near);
      } else if (t > dot.start) {
        flying.push([dot, age, fill]);
      }
    });

    // The way in, and the 30 degree circle around straight ahead.
    var from = small ? 1.5 : 1.7;
    pen.globalAlpha = 1;
    pen.strokeStyle = colour.soft;
    pen.beginPath();
    pen.moveTo(X - ahead[0] * R * from, Y + ahead[1] * R * from);
    pen.lineTo(X, Y);
    pen.stroke();
    pen.lineWidth = 1.5;
    pen.strokeStyle = colour.ink;
    pen.setLineDash([5, 4]);
    ring(Math.PI / 6);
    pen.setLineDash([]);

    flying.forEach(function (one) {
      var dot = one[0];
      var age = one[1];
      var wait = dot.direct ? 0 : LOOP;
      if (age < -wait) {
        if (!dot.seen) return;
        var r = (-(age + wait) / IN) * from;
        dotAt([-ahead[0], -ahead[1]], r, size, colour.ink, 0.8);
      } else if (age < 0) {
        var turn = dot.turn + ((age + LOOP) / LOOP) * 4 * Math.PI;
        dotAt([Math.cos(turn), Math.sin(turn)], 0.06 + 0.12 * dot.order, size * 1.1, one[2], 0.9);
      } else {
        dotAt(dot.to, age / OUT, size * 1.3, one[2], 1);
      }
    });

    pen.globalAlpha = 1;
    pen.fillStyle = colour.ink;
    pen.beginPath();
    pen.arc(X, Y, small ? 5 : 7, 0, 2 * Math.PI);
    pen.fill();

    pen.font = "600 " + word;
    pen.lineWidth = 4;
    pen.lineJoin = "round";
    pen.strokeStyle = colour.paper;
    function label(text, x, y, align) {
      pen.textAlign = align;
      pen.strokeText(text, x, y);
      pen.fillText(text, x, y);
    }
    label("H", X - ahead[0] * R * from, Y + ahead[1] * R * from - 10, "center");
    var tip = direction(Math.PI / 6, Math.PI / 2);
    label("Straight ahead", Math.min(X + tip[0] * R, width - (small ? 50 : 60)), Y - tip[1] * R - 9, "center");

    var direct = Math.round(100 * item.share);
    var words =
      (direct > 99 ? "Nearly all" : direct + " of 100") +
      " reactions are direct. " +
      Math.round(100 * item.near) +
      " of 100 H\u2082 leave inside the dashed circle; without a favourite direction it would be 7.";
    if (stage.textContent !== words) stage.textContent = words;
    readout.textContent = item.energy + " eV";
    slider.value = at;
    controls.style.setProperty("--done", at / end);
    controls.style.setProperty("--height", item.share);
    slider.setAttribute("aria-valuetext", item.energy + " electronvolts. " + words);
  }

  // One step for each energy, because nothing was calculated in between.
  var steps = DATA.map(function (item, k) {
    var y = (96 - 92 * item.share).toFixed(1);
    return (k ? "L" : "M") + (1000 * k) / DATA.length + " " + y + "L" + (1000 * (k + 1)) / DATA.length + " " + y;
  }).join("");
  controls.querySelectorAll("[data-curve]").forEach(function (path) {
    path.setAttribute("d", steps);
  });

  function label() {
    button.setAttribute("aria-label", playing ? "Pause" : at >= end ? "Play again" : "Play");
    button.classList.toggle("is-playing", playing);
  }

  function tick(now) {
    frame = 0;
    at = Math.min(end, at + (Math.max(0, Math.min(100, now - last)) / 1000) * (SPAN / SECONDS));
    last = now;
    if (at >= end) playing = false;
    draw();
    label();
    wake();
  }

  function wake() {
    if (!frame && playing && visible) frame = requestAnimationFrame(tick);
  }

  function play() {
    if (at >= end || !started) at = 0;
    playing = true;
    started = true;
    last = performance.now();
    label();
    wake();
  }

  function pause() {
    playing = false;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    label();
  }

  function paint() {
    var style = getComputedStyle(canvas);
    ["accent", "second", "ink", "soft", "rule"].forEach(function (name) {
      colour[name] = style.getPropertyValue("--" + name).trim();
    });
    colour.wash = style.getPropertyValue("--sphere").trim();
    colour.paper = style.getPropertyValue("--map-high").trim();
    colour.font = style.fontFamily;
    draw();
  }

  button.addEventListener("click", function () {
    if (playing) pause();
    else play();
  });
  slider.addEventListener("input", function () {
    started = true;
    at = +slider.value;
    pause();
    draw();
  });

  // Plays once by itself when it comes into view, unless the visitor prefers less motion.
  new IntersectionObserver(
    function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      last = performance.now();
      if (visible && !started && !calm.matches) play();
      else wake();
    },
    { threshold: 0.5 }
  ).observe(canvas);

  new ResizeObserver(function () {
    var dense = Math.min(3, window.devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dense);
    canvas.height = Math.round(height * dense);
    pen.setTransform(dense, 0, 0, dense, 0, 0);
    paint();
  }).observe(canvas);
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (document.fonts) document.fonts.ready.then(paint);

  controls.hidden = false;
  label();
})();

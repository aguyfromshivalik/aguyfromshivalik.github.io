// Small behaviours shared by every page. No libraries needed.
(function () {
  "use strict";
  var html = document.documentElement;

  // Theme button: first the opposite of what is showing, then the other one, then back to system. The first paint is handled in _includes/head.liquid.
  var themeButton = document.querySelector("[data-theme-button]");
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme(setting) {
    var theme = setting === "system" ? (systemDark.matches ? "dark" : "light") : setting;
    html.setAttribute("data-theme-setting", setting);
    html.setAttribute("data-theme", theme);
    if (themeButton) {
      var label = "Colour theme: " + setting + ". Change";
      themeButton.setAttribute("aria-label", label);
      themeButton.title = label;
    }
    document.querySelectorAll("iframe[data-follow-theme]").forEach(paintFrame);
  }
  function paintFrame(frame) {
    try {
      frame.contentDocument.documentElement.setAttribute("data-theme", html.getAttribute("data-theme"));
    } catch (e) {
      // The frame has not loaded yet; its load event calls this again.
    }
  }
  document.querySelectorAll("iframe[data-follow-theme]").forEach(function (frame) {
    frame.addEventListener("load", function () {
      paintFrame(frame);
    });
  });
  applyTheme(html.getAttribute("data-theme-setting") || "system");
  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var setting = html.getAttribute("data-theme-setting");
      var system = systemDark.matches ? "dark" : "light";
      var opposite = systemDark.matches ? "light" : "dark";
      var next = setting === "system" ? opposite : setting === opposite ? system : "system";
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        // Private browsing: the choice just lasts for this page.
      }
      applyTheme(next);
    });
  }
  systemDark.addEventListener("change", function () {
    applyTheme(html.getAttribute("data-theme-setting"));
  });

  // Menu on small screens.
  var menuButton = document.querySelector(".menu-button");
  var nav = document.querySelector(".site-nav");
  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !nav.classList.contains("is-open")) return;
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.focus();
    });
  }

  // Photo viewer: any <a data-photo="group" data-caption="..."> opens here.
  var photos = Array.prototype.slice.call(document.querySelectorAll("a[data-photo]"));
  var viewer = document.querySelector(".viewer");
  if (photos.length && viewer && viewer.showModal) {
    var picture = viewer.querySelector("img");
    var caption = viewer.querySelector(".viewer-caption");
    var count = viewer.querySelector("[data-viewer-count]");
    var group = [];
    var at = 0;

    var show = function (index) {
      at = (index + group.length) % group.length;
      var link = group[at];
      picture.src = link.href;
      picture.alt = link.getAttribute("data-caption") || "";
      caption.textContent = link.getAttribute("data-caption") || "";
      count.textContent = at + 1 + " of " + group.length;
      viewer.querySelector("[data-viewer-previous]").hidden = group.length < 2;
      viewer.querySelector("[data-viewer-next]").hidden = group.length < 2;
    };

    photos.forEach(function (link) {
      link.addEventListener("click", function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        group = photos.filter(function (other) {
          return other.getAttribute("data-photo") === link.getAttribute("data-photo");
        });
        show(group.indexOf(link));
        viewer.showModal();
      });
    });
    viewer.querySelector("[data-viewer-previous]").addEventListener("click", function () {
      show(at - 1);
    });
    viewer.querySelector("[data-viewer-next]").addEventListener("click", function () {
      show(at + 1);
    });
    // A click on the photo or on the dark area around it closes, like the Close button and Escape.
    viewer.addEventListener("click", function (event) {
      if (!event.target.closest("button, .viewer-caption")) viewer.close();
    });
    viewer.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") show(at - 1);
      if (event.key === "ArrowRight") show(at + 1);
    });
    viewer.addEventListener("close", function () {
      if (viewer.open) return; // another photo was opened straight away
      picture.removeAttribute("src");
      group[at].focus();
      group[at].dispatchEvent(new CustomEvent("photo-closed", { bubbles: true }));
      group[at].scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    var startX = null;
    viewer.addEventListener("touchstart", function (event) {
      startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    viewer.addEventListener("touchend", function (event) {
      if (startX === null) return;
      var moved = event.changedTouches[0].clientX - startX;
      if (Math.abs(moved) > 60) show(at + (moved < 0 ? 1 : -1));
      startX = null;
    });
  }

  // Memories: an overlapping carousel for each place. The current photo is in the middle, two more peek out on each side.
  // Arrows, dots, a swipe, the arrow keys or a click on a side photo change it; a click on the middle one opens it.
  // It moves by itself every few seconds until the visitor takes over or pauses it, and never with reduced motion.
  document.querySelectorAll("[data-carousel]").forEach(function (box) {
    var deck = box.querySelector("[data-deck]");
    var cards = Array.prototype.slice.call(deck.querySelectorAll(".photo"));
    var links = cards.map(function (card) {
      return card.querySelector("a");
    });
    var ratios = cards.map(function (card) {
      return parseFloat(card.style.getPropertyValue("--ratio"));
    });
    var dots = Array.prototype.slice.call(box.querySelectorAll("[data-dots] button:not([data-play])"));
    var play = box.querySelector("[data-play]");
    var caption = box.querySelector("[data-carousel-caption]");
    var total = cards.length;
    var now = 0;

    // Places from the middle: 0 is the current photo, -1 and 1 are beside it, and so on around the circle.
    var place = function (k) {
      if (total < 3) return k - now;
      var d = (k - now + total) % total;
      return d > total / 2 ? d - total : d;
    };
    var arrange = function () {
      var room = deck.clientWidth;
      var narrow = room < 600;
      var tall = narrow ? room * 0.66 : Math.min(352, room * 0.36);
      var sizes = ratios.map(function (ratio) {
        var width = Math.min(tall * ratio, room * (narrow ? 0.76 : 0.6));
        return { width: width, height: width / ratio };
      });
      deck.style.height = Math.max.apply(null, sizes.map(function (size) { return size.height; })) + 14 + "px";
      // Outer edge of each place. Whatever the shape of the middle photo, both sides fit in the room that is left.
      var half = sizes[now].width / 2;
      var left = room / 2 - half - 8;
      cards.forEach(function (card, k) {
        var d = place(k);
        var far = Math.min(Math.abs(d), 2);
        // Smaller towards the sides, also when the photo itself is taller than the one in the middle.
        var scale = [1, 0.84, 0.7][far] * (far ? Math.min(1, sizes[now].height / sizes[k].height) : 1);
        var width = sizes[k].width * scale;
        var x = 0;
        if (far) {
          var edge = half + Math.min(left * (far === 1 ? 0.55 : 1), sizes[now].width * (far === 1 ? 0.5 : 0.88));
          // A narrow photo never leaves a gap behind the one in front of it.
          x = Math.min(edge - width / 2, half + (far === 1 ? 0 : left * 0.45)) * (d < 0 ? -1 : 1);
          if (x * (d < 0 ? -1 : 1) + width / 2 > edge + 0.5) x = (edge - width / 2) * (d < 0 ? -1 : 1);
        }
        card.style.width = sizes[k].width + "px";
        card.style.zIndex = 3 - Math.min(Math.abs(d), 3);
        card.style.transform = "translate(-50%, -50%) translateX(" + x.toFixed(1) + "px) scale(" + scale + ")";
        card.classList.toggle("is-now", d === 0);
        card.classList.toggle("is-away", Math.abs(d) > 2);
        links[k].tabIndex = d === 0 ? 0 : -1;
        if (d === 0) card.removeAttribute("aria-hidden");
        else card.setAttribute("aria-hidden", "true");
      });
    };
    var show = function (k) {
      var hadFocus = document.activeElement === links[now];
      now = (k + total) % total;
      arrange();
      if (hadFocus) links[now].focus({ preventScroll: true });
      caption.textContent = links[now].getAttribute("data-caption");
      dots.forEach(function (dot, i) {
        if (i === now) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    };

    show(0);
    new ResizeObserver(arrange).observe(deck);
    // Turn the transitions on once the photos are in their places.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        box.classList.add("is-ready");
      });
    });
    if (total < 2) return;

    // Moving by itself.
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    var playing = !calm.matches;
    var seen = false;
    var held = false;
    var setPlaying = function (on) {
      playing = on;
      box.classList.toggle("is-playing", on);
      play.setAttribute("aria-label", on ? "Pause the moving photos" : "Let the photos move by themselves");
      // Read captions out only when the visitor changes the photo.
      caption.setAttribute("aria-live", on ? "off" : "polite");
    };
    setPlaying(playing);
    new IntersectionObserver(
      function (entries) {
        seen = entries[entries.length - 1].isIntersecting;
      },
      { threshold: 0.6 }
    ).observe(deck);
    var waited = 0;
    setInterval(function () {
      var viewer = document.querySelector(".viewer");
      if (!playing || !seen || held || document.hidden || (viewer && viewer.open) || box.querySelector(":focus-visible")) {
        waited = 0;
        return;
      }
      waited += 1;
      if (waited < 10) return;
      waited = 0;
      show(now + 1);
    }, 500);
    box.addEventListener("pointerenter", function (event) {
      held = event.pointerType === "mouse";
    });
    box.addEventListener("pointerleave", function () {
      held = false;
    });
    play.addEventListener("click", function () {
      setPlaying(!playing);
    });

    var go = function (k) {
      setPlaying(false);
      show(k);
    };
    box.querySelector("[data-previous]").addEventListener("click", function () {
      go(now - 1);
    });
    box.querySelector("[data-next]").addEventListener("click", function () {
      go(now + 1);
    });
    dots.forEach(function (dot, k) {
      dot.addEventListener("click", function () {
        go(k);
      });
    });
    deck.addEventListener(
      "click",
      function (event) {
        var k = cards.indexOf(event.target.closest(".photo"));
        if (k < 0 || k === now) return;
        event.preventDefault();
        event.stopPropagation();
        go(k);
      },
      true
    );
    box.addEventListener("keydown", function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft") go(now - 1);
      else if (event.key === "ArrowRight") go(now + 1);
      else return;
      event.preventDefault();
    });
    var start = null;
    deck.addEventListener("touchstart", function (event) {
      start = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    deck.addEventListener("touchend", function (event) {
      if (start === null) return;
      var moved = event.changedTouches[0].clientX - start;
      start = null;
      if (Math.abs(moved) > 40) go(now + (moved < 0 ? 1 : -1));
    });
    // After looking around in full size, the photo that was open last is in the middle.
    box.addEventListener("photo-closed", function (event) {
      go(cards.indexOf(event.target.closest(".photo")));
      links[now].focus({ preventScroll: true });
    });
  });

  // The bookshelf: a click takes a book out and turns it to its cover. Another click, or Escape, puts it back.
  // A book with a note then opens the note, and goes back when the note is closed.
  document.querySelectorAll("[data-shelf]").forEach(function (shelf) {
    var out = null;
    var timer = 0;
    var press = function (book, on) {
      book.classList.toggle("is-out", on);
      var button = book.querySelector("button");
      if (button.hasAttribute("aria-pressed")) button.setAttribute("aria-pressed", on);
    };
    var putBack = function () {
      clearTimeout(timer);
      if (out) press(out, false);
      out = null;
    };
    var takeOut = function (book) {
      putBack();
      // Near the right edge there is no room for the cover, so the book also moves to the left.
      var room = shelf.getBoundingClientRect().right - book.getBoundingClientRect().right;
      var needed = book.querySelector(".book-cover").offsetWidth * 1.12;
      book.style.setProperty("--shift", Math.min(0, room - needed) + "px");
      press(book, true);
      out = book;
      var panel = document.getElementById(book.querySelector("button").getAttribute("data-opens"));
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (panel) timer = setTimeout(function () { panel.showModal(); }, calm ? 0 : 650);
    };
    // Spines are as thick as the real books, so the letters adapt: the largest that fit, on one line or more.
    var fit = function (book) {
      var spine = book.querySelector(".book-spine");
      var parts = Array.prototype.slice.call(spine.children);
      var edge = spine.offsetWidth * 0.07;
      for (var size = 20; size >= 8; size -= 0.5) {
        spine.style.setProperty("--letters", size / 16 + "rem");
        var fits = parts.every(function (part) {
          return part.offsetLeft >= edge - 1 && part.offsetLeft + part.offsetWidth <= spine.offsetWidth - edge + 1 && part.offsetTop + part.offsetHeight <= spine.offsetHeight - 8;
        });
        if (fits) return;
      }
    };
    var fitAll = function () {
      shelf.querySelectorAll(".book").forEach(fit);
    };
    fitAll();
    if (document.fonts) document.fonts.ready.then(fitAll);
    shelf.querySelectorAll(".book").forEach(function (book) {
      book.querySelector("button").addEventListener("click", function () {
        if (out === book) putBack();
        else takeOut(book);
      });
      // The spine is printed in the colours of the cover's left edge, from head to foot, a little faded like paper or
      // cloth. Letters are cream or dark brown, whichever reads better, and the spine makes way until they read well.
      var cover = book.querySelector("img");
      var paint = function () {
        if (!cover.naturalWidth) return;
        var rows = 24;
        var dot = document.createElement("canvas");
        dot.width = 1;
        dot.height = rows;
        var pen = dot.getContext("2d", { willReadFrequently: true });
        pen.imageSmoothingQuality = "high";
        pen.drawImage(cover, 0, 0, cover.naturalWidth * 0.05, cover.naturalHeight, 0, 0, 1, rows);
        var data = pen.getImageData(0, 0, 1, rows);
        var mean = [0, 1, 2].map(function (c) {
          var sum = 0;
          for (var y = 0; y < rows; y++) sum += data.data[y * 4 + c] / rows;
          return sum;
        });
        var fade = function (rgb) {
          var grey = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
          return rgb.map(function (value, c) {
            return [30, 27, 24][c] + (grey + (value - grey) * 0.68) * [0.8, 0.775, 0.73][c];
          });
        };
        var light = function (rgb) {
          return rgb.reduce(function (sum, value, c) {
            value /= 255;
            return sum + [0.2126, 0.7152, 0.0722][c] * (value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4));
          }, 0);
        };
        var base = fade(mean);
        var onDark = light(base) < 0.2;
        var step = onDark ? 0.96 : 1.03;
        // The limits leave enough contrast for the letters after the shading of the spine is added.
        for (var n = 0; n < 40 && (onDark ? light(base) > 0.1 : light(base) < 0.45); n++) {
          base = base.map(function (value) {
            return Math.min(250, value * step);
          });
        }
        var change = fade(mean).map(function (value, c) {
          return base[c] / value;
        });
        for (var y = 0; y < rows; y++) {
          var row = fade([data.data[y * 4], data.data[y * 4 + 1], data.data[y * 4 + 2]]);
          for (var c = 0; c < 3; c++) data.data[y * 4 + c] = base[c] * 0.72 + row[c] * change[c] * 0.28;
        }
        pen.putImageData(data, 0, 0);
        book.style.setProperty("--print", "url(" + dot.toDataURL() + ")");
        book.style.setProperty("--spine", "rgb(" + base.map(Math.round).join(" ") + ")");
        book.style.setProperty("--on-spine", onDark ? "#f3ead8" : "#1a120c");
      };
      if (cover && cover.complete) paint();
      if (cover) cover.addEventListener("load", paint);
    });
    document.addEventListener("click", function (event) {
      if (out && !out.contains(event.target) && !event.target.closest("dialog")) putBack();
    });
    document.querySelectorAll(".note-panel").forEach(function (panel) {
      panel.addEventListener("click", function (event) {
        if (event.target === panel || event.target.closest(".note-close")) panel.close();
      });
      panel.addEventListener("close", putBack);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") putBack();
    });
  });

  // A book note that is longer than its panel can be reached and scrolled with the keyboard.
  document.querySelectorAll("[data-note]").forEach(function (note) {
    var more = function () {
      note.classList.toggle("has-more", note.scrollHeight - note.clientHeight - note.scrollTop > 4);
    };
    note.addEventListener("scroll", more, { passive: true });
    new ResizeObserver(function () {
      more();
      if (note.scrollHeight > note.clientHeight + 2) {
        note.tabIndex = 0;
        note.setAttribute("role", "region");
        note.setAttribute("aria-label", note.getAttribute("data-note"));
      } else {
        note.removeAttribute("tabindex");
        note.removeAttribute("role");
        note.removeAttribute("aria-label");
      }
    }).observe(note);
  });

  // Quotes: one at a time. Arrows, a swipe or the arrow keys change it; after the last comes the first again.
  document.querySelectorAll("[data-quotes]").forEach(function (box) {
    var quotes = Array.prototype.slice.call(box.querySelectorAll(".quote"));
    if (quotes.length < 2) return;
    var now = 0;
    var go = function (step) {
      quotes[now].classList.remove("is-now");
      now = (now + step + quotes.length) % quotes.length;
      quotes[now].classList.add("is-now");
      box.querySelector("[data-count]").textContent = now + 1 + " of " + quotes.length;
    };
    box.querySelector("[data-previous]").addEventListener("click", function () {
      go(-1);
    });
    box.querySelector("[data-next]").addEventListener("click", function () {
      go(1);
    });
    box.addEventListener("keydown", function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "ArrowRight") go(1);
      else return;
      event.preventDefault();
    });
    var start = null;
    box.addEventListener("touchstart", function (event) {
      start = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    box.addEventListener("touchend", function (event) {
      if (start === null) return;
      var moved = event.changedTouches[0].clientX - start;
      start = null;
      if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1);
    });
  });

  // Copy a BibTeX entry.
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var text = button.parentNode.querySelector("pre").textContent.trim();
      navigator.clipboard.writeText(text).then(
        function () {
          button.textContent = "Copied";
          setTimeout(function () {
            button.textContent = "Copy BibTeX";
          }, 2000);
        },
        function () {
          button.textContent = "Couldn't copy. Select the text instead";
        }
      );
    });
  });

  // The map talks to Google, so it loads only when asked.
  document.querySelectorAll("[data-map]").forEach(function (button) {
    button.addEventListener("click", function () {
      var holder = button.closest(".map");
      var frame = document.createElement("iframe");
      frame.src = button.getAttribute("data-map");
      frame.title = "Map: Department of Chemical Sciences, Padova";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      frame.allowFullscreen = true;
      holder.replaceChildren(frame);
      holder.classList.add("is-loaded");
    });
  });
})();

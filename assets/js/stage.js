/*
 * STAGE — motion & interaction layer for the site.
 * Vanilla JS, no dependencies. Every feature degrades gracefully:
 * without JS (or with prefers-reduced-motion) the content is simply shown.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = root.classList.contains("reduce-motion");
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (sel, ctx) {
    return (ctx || document).querySelector(sel);
  };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };
  var clamp = function (v, a, b) {
    return Math.max(a, Math.min(b, v));
  };

  /* ── Split text into words / letters ─────────────────────────────────── */
  function splitText() {
    $$("[data-split]").forEach(function (el) {
      var text = el.textContent.replace(/\s+/g, " ").trim();
      el.setAttribute("aria-label", text);
      el.textContent = "";
      var i = 0;
      text.split(" ").forEach(function (word, wi, arr) {
        var w = document.createElement("span");
        w.className = "w";
        w.setAttribute("aria-hidden", "true");
        Array.from(word).forEach(function (c) {
          var s = document.createElement("span");
          s.className = "ch";
          s.style.setProperty("--i", i++);
          s.textContent = c;
          w.appendChild(s);
        });
        el.appendChild(w);
        if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
      });
    });

    $$("[data-words]").forEach(function (el) {
      var words = el.textContent.replace(/\s+/g, " ").trim().split(" ");
      el.textContent = "";
      words.forEach(function (word, i) {
        var s = document.createElement("span");
        s.className = "wd";
        s.textContent = word;
        el.appendChild(s);
        if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
      });
    });
  }

  /* ── Overture (home, once per session) ───────────────────────────────── */
  function overture() {
    var el = $("#overture");
    var startHero = function () {
      root.classList.add("hero-go");
      setTimeout(function () {
        root.classList.add("hero-done");
      }, 4200);
    };

    if (!el || !root.classList.contains("overture-on")) {
      if ($("#hero")) requestAnimationFrame(startHero);
      return;
    }

    var opened = false;
    var open = function () {
      if (opened) return;
      opened = true;
      try {
        sessionStorage.setItem("overturePlayed", "1");
      } catch (e) {}
      root.classList.add("overture-opening");
      setTimeout(startHero, 250);
      setTimeout(function () {
        root.classList.remove("overture-on", "overture-opening");
      }, 1500);
    };

    var timer = setTimeout(open, 2300);
    var skip = function () {
      clearTimeout(timer);
      open();
    };
    el.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("wheel", skip, { once: true, passive: true });
    window.addEventListener("touchmove", skip, { once: true, passive: true });
  }

  /* ── Scroll reveals ──────────────────────────────────────────────────── */
  function reveals() {
    // Auto-tag long-form content so it drifts in paragraph by paragraph.
    $$(".bio__text > p, .post article > p, .post article > h2, .post article > ul, .post article > blockquote").forEach(
      function (el) {
        if (!el.hasAttribute("data-reveal") && !el.closest("[data-reveal]")) el.setAttribute("data-reveal", "");
      }
    );

    var items = $$("[data-reveal]");
    if (!("IntersectionObserver" in window) || reduce) {
      items.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ── Navbar: glass on scroll, hide on the way down ───────────────────── */
  function navbar() {
    var nav = $("#navbar");
    if (!nav) return;
    var last = window.scrollY;
    var collapse = $("#navbarNav");
    var onScroll = function () {
      var y = window.scrollY;
      nav.classList.toggle("is-scrolled", y > 40);
      var open = collapse && collapse.classList.contains("show");
      if (!open) {
        if (y > last + 6 && y > 320) nav.classList.add("is-hidden");
        else if (y < last - 6 || y < 320) nav.classList.remove("is-hidden");
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var toggler = $(".navbar-toggler", nav);
    if (toggler) {
      toggler.addEventListener("click", function () {
        // Bootstrap flips `.collapsed` after this handler runs.
        nav.classList.toggle("is-open", toggler.classList.contains("collapsed"));
      });
    }
  }

  /* ── Scroll-linked effects (single rAF loop) ─────────────────────────── */
  function scrollFx() {
    var hero = $("#hero");
    var heroInner = hero && $(".hero__inner", hero);
    var heroMedia = hero && $(".hero__media", hero);
    var words = $$("[data-words]");
    var zooms = $$("[data-scrollzoom]");
    var drifts = $$("[data-drift]");
    var mx = 0,
      my = 0,
      cx = 0,
      cy = 0;
    var ticking = false;

    if (hero && finePointer && !reduce) {
      hero.addEventListener("mousemove", function (e) {
        var r = hero.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width - 0.5;
        my = (e.clientY - r.top) / r.height - 0.5;
      });
      (function loop() {
        cx += (mx - cx) * 0.045;
        cy += (my - cy) * 0.045;
        if (heroMedia && window.scrollY < window.innerHeight) {
          var sy = window.scrollY * 0.22;
          heroMedia.style.transform = "translate3d(" + (-cx * 26).toFixed(2) + "px," + (-cy * 18 + sy).toFixed(2) + "px,0)";
        }
        requestAnimationFrame(loop);
      })();
    }

    var update = function () {
      ticking = false;
      var vh = window.innerHeight;
      var y = window.scrollY;

      if (heroInner && y < vh && !reduce) {
        var p = clamp(y / (vh * 0.8), 0, 1);
        heroInner.style.transform = "translate3d(0," + (y * 0.32).toFixed(1) + "px,0)";
        heroInner.style.opacity = (1 - p).toFixed(3);
        if (heroMedia && !finePointer) heroMedia.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0)";
      }

      words.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var spans = el.children;
        // Lights up word by word as the block travels through the middle of the viewport.
        var prog = clamp((vh * 0.88 - r.top) / (vh * 0.5 + r.height * 0.6), 0, 1);
        var lit = reduce ? spans.length : Math.round(prog * spans.length);
        for (var i = 0; i < spans.length; i++) spans[i].classList.toggle("is-lit", i < lit);
      });

      // Items drift at their own pace (data-drift = px of travel across the viewport).
      if (!reduce && window.innerWidth > 760) {
        drifts.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.bottom < -150 || r.top > vh + 150) return;
          var p = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;
          el.style.transform = "translate3d(0," + (p * parseFloat(el.getAttribute("data-drift"))).toFixed(1) + "px,0)";
        });
      }

      if (!reduce) {
        zooms.forEach(function (el) {
          var r = el.parentNode.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
          el.style.transform = "translate3d(0," + ((p - 0.5) * -60).toFixed(1) + "px,0) scale(" + (1.14 - p * 0.12).toFixed(3) + ")";
        });
      }
    };
    var req = function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    update();
  }

  /* ── Gold dust drifting in the spotlight ─────────────────────────────── */
  function dust() {
    var canvas = $("[data-dust]");
    if (!canvas || reduce || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, parts;
    var running = true;
    var mx = 0,
      my = 0;

    var make = function () {
      var depth = Math.random();
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.3 + depth * 1.3,
        d: depth,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -(0.05 + depth * 0.22),
        ph: Math.random() * Math.PI * 2,
        sp: 0.004 + Math.random() * 0.012,
      };
    };
    var resize = function () {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(clamp((w * h) / 20000, 30, 90));
      parts = [];
      for (var i = 0; i < n; i++) parts.push(make());
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener(
      "mousemove",
      function (e) {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        var was = running;
        running = es[0].isIntersecting;
        if (running && !was) requestAnimationFrame(tick);
      }).observe(canvas);
    }

    function tick() {
      if (!running || document.hidden) {
        if (document.hidden) setTimeout(function () { requestAnimationFrame(tick); }, 400);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.ph += p.sp;
        p.x += p.vx + Math.sin(p.ph) * 0.18;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        var a = (0.25 + 0.75 * Math.abs(Math.sin(p.ph * 1.7))) * (0.25 + p.d * 0.6);
        var x = p.x - mx * 40 * p.d;
        var y = p.y - my * 26 * p.d;
        var g = ctx.createRadialGradient(x, y, 0, x, y, p.r * 3.2);
        g.addColorStop(0, "rgba(255,236,196," + a.toFixed(3) + ")");
        g.addColorStop(0.4, "rgba(230,190,128," + (a * 0.45).toFixed(3) + ")");
        g.addColorStop(1, "rgba(230,190,128,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ── Pointer niceties: follower ring, magnetic buttons, tilt ─────────── */
  function pointer() {
    if (!finePointer || reduce) return;

    var cur = $(".stage-cursor");
    var ring = cur && $(".stage-cursor__ring", cur);
    if (ring) {
      root.classList.add("has-cursor");
      var x = -100,
        y = -100,
        rx = -100,
        ry = -100;
      window.addEventListener(
        "mousemove",
        function (e) {
          x = e.clientX;
          y = e.clientY;
          cur.classList.add("is-on");
          var t = e.target;
          var link = t.closest && t.closest("a, button, input, textarea, .act");
          cur.classList.toggle("is-link", !!link);
        },
        { passive: true }
      );
      document.addEventListener("mouseleave", function () {
        cur.classList.remove("is-on");
      });
      (function loop() {
        rx += (x - rx) * 0.16;
        ry += (y - ry) * 0.16;
        ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
        requestAnimationFrame(loop);
      })();
    }

    $$("[data-magnetic]").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + (dx * 0.22).toFixed(1) + "px," + (dy * 0.32).toFixed(1) + "px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transform = "";
      });
    });

    $$("[data-tilt]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        el.style.transition = "transform .25s ease-out";
      });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform =
          "perspective(1100px) rotateX(" + (-py * 4).toFixed(2) + "deg) rotateY(" + (px * 5).toFixed(2) + "deg)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transition = "transform .9s cubic-bezier(.22,1,.36,1)";
        el.style.transform = "";
      });
    });
  }

  /* ── Page transitions ────────────────────────────────────────────────── */
  function transitions() {
    window.addEventListener("pageshow", function () {
      root.classList.remove("is-leaving");
    });
    if (reduce) return;
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-lightbox")) return;
      var url;
      try {
        url = new URL(a.href, location.href);
      } catch (err) {
        return;
      }
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname && (url.hash || url.search === location.search)) return;
      e.preventDefault();
      root.classList.add("is-leaving");
      setTimeout(function () {
        location.href = a.href;
      }, 380);
    });
  }

  /* ── YouTube poster fallback (maxres is not available for every video) ─ */
  function posters() {
    $$("img[data-yt]").forEach(function (img) {
      var fallback = function () {
        var hq = "https://i.ytimg.com/vi/" + img.getAttribute("data-yt") + "/hqdefault.jpg";
        if (img.src !== hq) {
          img.classList.add("is-fallback");
          img.src = hq;
        }
      };
      var check = function () {
        if (img.naturalWidth && img.naturalWidth <= 120) fallback();
      };
      img.addEventListener("error", fallback);
      img.addEventListener("load", check);
      if (img.complete) {
        if (!img.naturalWidth) fallback();
        else check();
      }
    });
  }

  /* ── Lightbox (gallery) & theatre (videos) ───────────────────────────── */
  function lightbox() {
    var photos = $$("[data-lightbox]");
    var videos = $$("[data-video]");
    if (!photos.length && !videos.length) return;

    var lb = document.createElement("div");
    lb.className = "lb";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML =
      '<button class="lb__btn lb__btn--close" type="button" aria-label="Close">✕</button>' +
      '<button class="lb__btn lb__btn--prev" type="button" aria-label="Previous">←</button>' +
      '<button class="lb__btn lb__btn--next" type="button" aria-label="Next">→</button>' +
      '<div class="lb__stage"></div>' +
      '<div class="lb__bar"><b></b><span></span></div>';
    document.body.appendChild(lb);

    var stage = $(".lb__stage", lb);
    var count = $(".lb__bar b", lb);
    var caption = $(".lb__bar span", lb);
    var list = [];
    var index = 0;
    var mode = "";
    var lastFocus = null;
    var pad = function (n) {
      return (n < 10 ? "0" : "") + n;
    };

    function render(first) {
      var item = list[index];
      count.textContent = pad(index + 1) + " / " + pad(list.length);
      if (mode === "video") {
        caption.textContent = item.getAttribute("data-title") || "";
        stage.innerHTML =
          '<iframe src="https://www.youtube.com/embed/' +
          encodeURIComponent(item.getAttribute("data-video")) +
          '?autoplay=1&rel=0&modestbranding=1" title="' +
          (item.getAttribute("data-title") || "Performance").replace(/"/g, "&quot;") +
          '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
      } else {
        caption.textContent = "";
        var img = $("img", stage);
        if (!img) {
          img = document.createElement("img");
          img.alt = "";
          img.draggable = false;
          stage.appendChild(img);
          // transparent shield over the photo, so it cannot be dragged or saved directly
          var shield = document.createElement("span");
          shield.className = "lb__shield";
          stage.appendChild(shield);
        }
        var src = item.getAttribute("data-full");
        if (first) {
          img.src = src;
        } else {
          img.classList.add("is-swapping");
          setTimeout(function () {
            img.onload = function () {
              img.classList.remove("is-swapping");
            };
            img.src = src;
          }, 220);
        }
        // warm the neighbours
        [index + 1, index - 1].forEach(function (i) {
          var n = list[(i + list.length) % list.length];
          if (n) new Image().src = n.getAttribute("data-full");
        });
      }
    }

    function open(items, i, m) {
      list = items;
      index = i;
      mode = m;
      lastFocus = document.activeElement;
      lb.classList.toggle("lb--video", m === "video");
      stage.innerHTML = "";
      render(true);
      lb.classList.add("is-open");
      root.classList.add("lb-lock");
      $(".lb__btn--close", lb).focus();
    }

    function close() {
      lb.classList.remove("is-open");
      root.classList.remove("lb-lock");
      setTimeout(function () {
        if (!lb.classList.contains("is-open")) stage.innerHTML = "";
      }, 500);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function step(d) {
      if (list.length < 2) return;
      index = (index + d + list.length) % list.length;
      render(false);
    }

    photos.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        open(photos, i, "photo");
      });
    });
    videos.forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.preventDefault();
        // De-duplicate by id so the featured poster and grid share one playlist.
        var seen = {};
        var uniq = videos.filter(function (v) {
          var id = v.getAttribute("data-video");
          if (seen[id]) return false;
          seen[id] = true;
          return true;
        });
        var id = b.getAttribute("data-video");
        var i = 0;
        uniq.forEach(function (v, k) {
          if (v.getAttribute("data-video") === id) i = k;
        });
        open(uniq, i, "video");
      });
    });

    $(".lb__btn--close", lb).addEventListener("click", close);
    $(".lb__btn--prev", lb).addEventListener("click", function () {
      step(-1);
    });
    $(".lb__btn--next", lb).addEventListener("click", function () {
      step(1);
    });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) close();
    });
    window.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    });

    var tx = null;
    lb.addEventListener(
      "touchstart",
      function (e) {
        tx = e.touches[0].clientX;
      },
      { passive: true }
    );
    lb.addEventListener(
      "touchend",
      function (e) {
        if (tx === null || mode === "video") return;
        var dx = e.changedTouches[0].clientX - tx;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        tx = null;
      },
      { passive: true }
    );
  }

  /* ── Gallery: lay photos out row by row ──────────────────────────────── */
  // CSS columns fill top-to-bottom, which would put the *last* photos at the top
  // of the right-hand column. Dealing them out across columns keeps the page
  // order = reading order (earlier photos higher up, later ones further down).
  function galleryRows() {
    var gal = $(".photo-gallery");
    if (!gal) return;
    var items = $$(".photo-card", gal);
    var current = 0;
    var cols = [];
    // Each column drifts at its own pace while scrolling (px of travel across the viewport).
    var DRIFT = [-34, 42, -14];

    var layout = function () {
      var w = window.innerWidth;
      var n = w <= 460 ? 1 : w <= 900 ? 2 : 3;
      if (n === current) return;
      current = n;
      gal.classList.add("is-rows");
      gal.innerHTML = "";
      cols = [];
      var block = null;
      var k = 0;
      var features = 0;
      // Column heights of the current block, in units of one column width, so each
      // photo can go to the shortest column and the block ends on an even line.
      var heights = [];
      var newBlock = function () {
        block = document.createElement("div");
        block.className = "photo-gallery__block";
        for (var i = 0; i < n; i++) {
          var c = document.createElement("div");
          c.className = "photo-gallery__col";
          block.appendChild(c);
          cols.push({ el: c, drift: DRIFT[i % DRIFT.length] });
        }
        gal.appendChild(block);
        heights = [];
        placed = [];
        for (var j = 0; j < n; j++) {
          placed.push([]);
          var col = block.children[j];
          var cw = col.getBoundingClientRect().width || 1;
          // the staggered start of each column counts towards its height
          heights.push((parseFloat(getComputedStyle(col).marginTop) || 0) / cw);
        }
        k = 0;
      };
      var GAP = 0.09; // vertical gap between photos, in column widths
      var placed = [];
      // When a block is complete, move single photos from the tallest column to the
      // shortest one for as long as that makes the bottom edge more even.
      var spreadOf = function (h) {
        return Math.max.apply(null, h) - Math.min.apply(null, h);
      };
      var finishBlock = function () {
        if (!block || n < 2) return;
        for (var pass = 0; pass < 10; pass++) {
          var hi = 0,
            lo = 0;
          for (var j = 1; j < n; j++) {
            if (heights[j] > heights[hi]) hi = j;
            if (heights[j] < heights[lo]) lo = j;
          }
          if (hi === lo || placed[hi].length < 2) break;
          var best = -1;
          var bestSpread = spreadOf(heights) - 0.03;
          placed[hi].forEach(function (it, idx) {
            var h = heights.slice();
            h[hi] -= it.r;
            h[lo] += it.r;
            var sp = spreadOf(h);
            if (sp < bestSpread) {
              bestSpread = sp;
              best = idx;
            }
          });
          if (best < 0) break;
          var it = placed[hi].splice(best, 1)[0];
          block.children[lo].appendChild(it.el);
          placed[lo].push(it);
          heights[hi] -= it.r;
          heights[lo] += it.r;
        }
      };
      var shortest = function () {
        var best = 0;
        for (var j = 1; j < heights.length; j++) if (heights[j] < heights[best] - 0.02) best = j;
        return best;
      };
      var spread = null;
      items.forEach(function (el) {
        if (el.classList.contains("photo-card--portrait")) {
          // Studio portraits sit together in their own designed spread.
          if (!spread) {
            var label = document.createElement("p");
            label.className = "photo-gallery__label";
            label.textContent = "Portraits";
            gal.appendChild(label);
            spread = document.createElement("div");
            spread.className = "photo-gallery__spread";
            gal.appendChild(spread);
          }
          spread.appendChild(el);
          finishBlock();
          block = null;
          return;
        }
        spread = null;
        if (n > 1 && el.classList.contains("photo-card--feature")) {
          // A featured photo closes the current block and sits on its own row,
          // alternating left / right.
          el.classList.toggle("is-right", features++ % 2 === 1);
          gal.appendChild(el);
          finishBlock();
          block = null;
          return;
        }
        if (!block) newBlock();
        var target = shortest();
        var r = (parseFloat(el.getAttribute("data-ratio")) || 0.75) + GAP;
        block.children[target].appendChild(el);
        heights[target] += r;
        placed[target].push({ el: el, r: r });
      });
      finishBlock();
      drift();
    };

    var ticking = false;
    var drift = function () {
      ticking = false;
      if (reduce || current < 2) {
        cols.forEach(function (c) {
          c.el.style.transform = "";
        });
        return;
      }
      var vh = window.innerHeight;
      cols.forEach(function (c) {
        var r = c.el.parentNode.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var p = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;
        c.el.style.transform = "translate3d(0," + (p * c.drift * 2).toFixed(1) + "px,0)";
      });
    };

    layout();
    window.addEventListener("resize", layout);
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(drift);
        }
      },
      { passive: true }
    );
  }

  /* ── Contact form: send without leaving the page ─────────────────────── */
  function contactForm() {
    var form = $("[data-ajax-form]");
    if (!form || !window.fetch || !window.FormData) return;
    var status = $("#form-status");
    var done = $(".cform__done");
    var btn = $('button[type="submit"]', form);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      status.className = "form-status";
      status.textContent = "Sending…";
      btn.disabled = true;
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("Request failed");
          form.hidden = true;
          if (done) done.hidden = false;
        })
        .catch(function () {
          status.className = "form-status is-error";
          status.textContent = "Something went wrong — please try again.";
          btn.disabled = false;
        });
    });
  }

  /* ── Image protection (a deterrent, not a lock) ──────────────────────── */
  // Blocks the casual ways of saving a photo: right-click / long-press menus and
  // dragging images out of the page. Form fields and links keep their menus.
  function protectImages() {
    var guarded = "img, .photo-card, .lb, .poster, .hero, .finale, .contact, .act, .bio__portrait, .bio-inline-figure";
    document.addEventListener("contextmenu", function (e) {
      if (e.target.closest && e.target.closest("input, textarea")) return;
      if (e.target.closest && e.target.closest(guarded)) e.preventDefault();
    });
    document.addEventListener("dragstart", function (e) {
      if (e.target.closest && e.target.closest(guarded)) e.preventDefault();
    });
  }

  /* ── Boot ────────────────────────────────────────────────────────────── */
  function boot() {
    splitText();
    overture();
    reveals();
    navbar();
    scrollFx();
    dust();
    pointer();
    transitions();
    posters();
    protectImages();
    lightbox();
    galleryRows(); // after lightbox(), which records the photos in page order
    contactForm();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

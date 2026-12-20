// ---------- Modals (used by older pages) ----------
function openModal(id) {
  document.getElementById(id).style.display = "block";
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

window.addEventListener("click", function (event) {
  document.querySelectorAll(".modal").forEach(function (modal) {
    if (event.target === modal) modal.style.display = "none";
  });
});

document.addEventListener("DOMContentLoaded", function () {
  // ---------- Highlight current page in the nav ----------
  var page = location.pathname.split("/").pop() || "index.html";
  // project pages light up whichever list they belong to (Engineering or Personal)
  var back = document.querySelector(".back-link");
  if (location.pathname.indexOf("/projects/") !== -1 && back) {
    page = back.getAttribute("href").split("/").pop();
  }
  document.querySelectorAll(".topnav a").forEach(function (link) {
    var target = link.getAttribute("href").split("/").pop();
    if (target === page) {
      link.classList.add("active");
    }
  });

  // ---------- Scroll progress bar ----------
  var bar = document.querySelector(".scroll-progress");
  if (bar) {
    var updateBar = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
    };
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();
  }

  // ---------- Reveal-on-scroll ----------
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // ---------- Project filters ----------
  var filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.dataset.filter;
      filterBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      document.querySelectorAll(".post").forEach(function (post) {
        var cats = (post.dataset.cats || "").split(" ");
        var show = cat === "all" || cats.indexOf(cat) !== -1;
        post.hidden = !show;
        if (show) post.classList.add("is-visible");
      });
    });
  });

  // ---------- Resume section tracker ----------
  var tocLinks = document.querySelectorAll(".resume-toc a[href^='#']");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var sections = Array.prototype.map.call(tocLinks, function (a) {
      return document.querySelector(a.getAttribute("href"));
    }).filter(Boolean);

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        tocLinks.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + entry.target.id;
          a.classList.toggle("active", on);
          if (on && a.scrollIntoView && window.innerWidth <= 860) {
            a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
          }
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }
});


// ==========================================================================
// Web & Blueprint theme effects
// ==========================================================================
document.addEventListener("DOMContentLoaded", function () {
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SPIDER_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">' +
    '<ellipse cx="12" cy="14" rx="3.2" ry="4" fill="currentColor" stroke="none"/>' +
    '<circle cx="12" cy="8.6" r="2" fill="currentColor" stroke="none"/>' +
    '<path d="M9.4 11.5 5 8.5 3.5 4M14.6 11.5 19 8.5 20.5 4M9 13.5 4 12.5 1.5 9.5M15 13.5 20 12.5 22.5 9.5' +
    'M9 15.5 4.5 17 2.5 21M15 15.5 19.5 17 21.5 21M9.8 17.6 7.5 21 7 23.5M14.2 17.6 16.5 21 17 23.5"/></svg>';

  var SPLAT_SVG = (function () {
    var spokes = 10, rings = 4, d = "";
    for (var i = 0; i < spokes; i++) {
      var a = (i / spokes) * Math.PI * 2 + (i % 2 ? 0.12 : -0.08);
      var len = 46 + (i % 3) * 5;
      d += "M50 50L" + (50 + Math.cos(a) * len).toFixed(1) + " " + (50 + Math.sin(a) * len).toFixed(1);
    }
    for (var r = 1; r <= rings; r++) {
      var rad = r * 10.5;
      for (var k = 0; k <= spokes; k++) {
        var ang = (k / spokes) * Math.PI * 2;
        var x = 50 + Math.cos(ang) * rad, y = 50 + Math.sin(ang) * rad;
        if (k === 0) { d += "M" + x.toFixed(1) + " " + y.toFixed(1); continue; }
        var mid = ((k - 0.5) / spokes) * Math.PI * 2, s = rad * 0.82;
        d += "Q" + (50 + Math.cos(mid) * s).toFixed(1) + " " + (50 + Math.sin(mid) * s).toFixed(1) + " " + x.toFixed(1) + " " + y.toFixed(1);
      }
    }
    return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  })();

  // ---------- Spider that lowers itself on a thread as you scroll ----------
  var drop = document.createElement("div");
  drop.className = "web-drop";
  drop.setAttribute("aria-hidden", "true");
  drop.innerHTML = '<span class="thread"></span><span class="spider">' + SPIDER_SVG + "</span>";
  document.body.appendChild(drop);
  var setDrop = function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    var top = 72, bottom = window.innerHeight - 40;
    drop.style.setProperty("--drop", (top + p * (bottom - top)).toFixed(1) + "px");
  };
  window.addEventListener("scroll", setDrop, { passive: true });
  window.addEventListener("resize", setDrop);
  setDrop();

  // ---------- Click empty space to shoot a web ----------
  if (!reduceMotion) {
    document.addEventListener("click", function (e) {
      if (e.target.closest("a, button, input, textarea, select, iframe, .modal, summary, label")) return;
      if (window.getSelection && String(window.getSelection())) return;
      var splat = document.createElement("div");
      splat.className = "web-splat";
      splat.innerHTML = SPLAT_SVG;
      splat.style.left = e.clientX + "px";
      splat.style.top = e.clientY + "px";
      document.body.appendChild(splat);
      splat.addEventListener("animationend", function () { splat.remove(); });
    });
  }

  // ---------- Hero web that stretches toward your cursor ----------
  var hero = document.querySelector(".hero");
  if (!hero || !window.HTMLCanvasElement) return;
  var canvas = document.createElement("canvas");
  canvas.className = "web-canvas";
  canvas.setAttribute("aria-hidden", "true");
  hero.insertBefore(canvas, hero.firstChild);
  var ctx = canvas.getContext("2d");
  var SPOKES = 14, RINGS = 10, pts = [], W = 0, H = 0, cx = 0, cy = 0;
  var mouse = { x: -9999, y: -9999 }, running = false, dpr = 1;

  function build() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W * 0.78; cy = H * 0.12;
    var R = Math.hypot(W, H) * 0.85;
    pts = [];
    for (var r = 0; r < RINGS; r++) {
      var row = [], rr = Math.pow((r + 1) / RINGS, 1.2) * R;
      for (var s = 0; s < SPOKES; s++) {
        var a = (s / SPOKES) * Math.PI * 2 + (r % 2 ? 0.03 : 0);
        var jitter = 1 + Math.sin(s * 12.9898 + r * 78.233) * 0.06;
        var x = cx + Math.cos(a) * rr * jitter, y = cy + Math.sin(a) * rr * jitter;
        row.push({ ox: x, oy: y, x: x, y: y, vx: 0, vy: 0 });
      }
      pts.push(row);
    }
  }

  function step() {
    var pull = 110;
    for (var r = 0; r < pts.length; r++) {
      for (var s = 0; s < SPOKES; s++) {
        var p = pts[r][s];
        var dx = mouse.x - p.ox, dy = mouse.y - p.oy, dist = Math.hypot(dx, dy);
        var tx = p.ox, ty = p.oy;
        if (dist < pull) { var f = (1 - dist / pull) * 0.45; tx += dx * f; ty += dy * f; }
        p.vx = (p.vx + (tx - p.x) * 0.08) * 0.82;
        p.vy = (p.vy + (ty - p.y) * 0.08) * 0.82;
        p.x += p.vx; p.y += p.vy;
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(110, 210, 150, 0.22)";
    ctx.beginPath();
    for (var s = 0; s < SPOKES; s++) {
      ctx.moveTo(cx, cy);
      for (var r = 0; r < pts.length; r++) ctx.lineTo(pts[r][s].x, pts[r][s].y);
    }
    for (var r2 = 0; r2 < pts.length; r2++) {
      var row = pts[r2];
      ctx.moveTo(row[0].x, row[0].y);
      for (var k = 1; k <= SPOKES; k++) {
        var a = row[k - 1], b = row[k % SPOKES];
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        ctx.quadraticCurveTo(mx + (cx - mx) * 0.1, my + (cy - my) * 0.1, b.x, b.y);
      }
    }
    ctx.stroke();
    // dew drops on a few junctions
    ctx.fillStyle = "rgba(120, 230, 165, 0.55)";
    for (var r3 = 1; r3 < pts.length; r3 += 3) {
      for (var s2 = (r3 % 2); s2 < SPOKES; s2 += 4) {
        ctx.beginPath(); ctx.arc(pts[r3][s2].x, pts[r3][s2].y, 1.4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  function settled() {
    for (var r = 0; r < pts.length; r++) for (var s = 0; s < SPOKES; s++) {
      var p = pts[r][s];
      if (Math.abs(p.vx) + Math.abs(p.vy) > 0.02 || Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy) > 0.2) return false;
    }
    return true;
  }

  function loop() {
    step(); draw();
    if (mouse.x < -999 && settled()) { running = false; return; }
    requestAnimationFrame(loop);
  }
  function kick() { if (!running && !reduceMotion) { running = true; requestAnimationFrame(loop); } }

  build(); draw();
  window.addEventListener("resize", function () { build(); draw(); });
  if (!reduceMotion) {
    hero.addEventListener("pointermove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top; kick();
    });
    hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; kick(); });
  }
});

// ---------- Page change: the spider shoots a web at the tab you picked and swings to it ----------
// The web is anchored under the tab you're going to, so its length is just the distance
// between where the spider starts and that tab. It stretches to whatever it needs to be.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var SPIDER =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">' +
    '<ellipse cx="12" cy="14" rx="3.2" ry="4" fill="currentColor" stroke="none"/>' +
    '<circle cx="12" cy="8.6" r="2" fill="currentColor" stroke="none"/>' +
    '<path d="M9.4 11.5 5 8.5 3.5 4M14.6 11.5 19 8.5 20.5 4M9 13.5 4 12.5 1.5 9.5M15 13.5 20 12.5 22.5 9.5' +
    'M9 15.5 4.5 17 2.5 21M15 15.5 19.5 17 21.5 21M9.8 17.6 7.5 21 7 23.5M14.2 17.6 16.5 21 17 23.5"/></svg>';
  var ORDER = ["index.html", "about.html", "projects.html", "personal.html", "food.html", "resume.html"];
  function fileOf(path) { return (path || "").split("#")[0].split("/").pop() || "index.html"; }
  function sectionOf(path, backHref) {
    if (path.indexOf("/projects/") !== -1) return backHref ? fileOf(backHref) : null;
    var f = fileOf(path);
    if (f === "munchables.html") return "food.html";
    return ORDER.indexOf(f) === -1 ? null : f;
  }
  function currentSection() {
    var back = document.querySelector(".back-link");
    return sectionOf(location.pathname, back && back.getAttribute("href"));
  }
  // the point right under a page's tab (the logo stands in for Home)
  function tabPoint(section) {
    var el = null;
    if (section === "index.html") el = document.querySelector(".logo a");
    else document.querySelectorAll(".topnav a").forEach(function (l) {
      if (fileOf(l.getAttribute("href")) === section) el = l;
    });
    if (!el) return { x: window.innerWidth / 2, y: 56 };
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.bottom };
  }

  function makeRig() {
    var wrap = document.createElement("div");
    wrap.className = "web-swing";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<svg class="web-swing-line"><line x1="0" y1="0" x2="0" y2="0"/></svg><span class="spider">' + SPIDER + "</span>";
    document.body.appendChild(wrap);
    var line = wrap.querySelector("line"), sp = wrap.querySelector(".spider");
    return {
      el: wrap,
      draw: function (ax, ay, sx, sy, webFrac) {
        var f = webFrac == null ? 1 : webFrac;
        line.setAttribute("x1", sx); line.setAttribute("y1", sy);
        line.setAttribute("x2", sx + (ax - sx) * f); line.setAttribute("y2", sy + (ay - sy) * f);
        var ang = Math.atan2(sx - ax, sy - ay) * 180 / Math.PI;
        sp.style.transform = "translate(" + (sx - 13) + "px," + (sy - 6) + "px) rotate(" + (-ang) + "deg)";
      }
    };
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // leaving: shoot the web, then swing from the start point down under the target tab
  function swingTo(start, anchor, done) {
    var R = Math.max(40, Math.hypot(start.x - anchor.x, start.y - anchor.y));
    var maxR = window.innerHeight - anchor.y - 40;
    if (R > maxR) R = maxR;
    var th0 = Math.atan2(start.x - anchor.x, Math.max(1, start.y - anchor.y));
    if (Math.abs(start.x - anchor.x) < 2) th0 = 0.6; // same tab: little swing in from the side
    var rig = makeRig(), t0 = null, SHOOT = 140, SWING = 520;
    function frame(now) {
      if (t0 === null) t0 = now;
      var t = now - t0, th, f = 1;
      if (t < SHOOT) { th = th0; f = t / SHOOT; }
      else th = th0 * (1 - ease(Math.min(1, (t - SHOOT) / SWING)));
      rig.draw(anchor.x, anchor.y, anchor.x + R * Math.sin(th), anchor.y + R * Math.cos(th), f);
      if (t < SHOOT + SWING) requestAnimationFrame(frame);
      else done(R, th0);
    }
    requestAnimationFrame(frame);
  }

  // arriving: hang under the new tab, sway a little, then reel back up
  function arrive(state) {
    var anchor = tabPoint(currentSection());
    var R0 = Math.min(state.R, window.innerHeight - anchor.y - 40);
    var amp = -0.22 * Math.sign(state.th0 || 1);
    var rig = makeRig(), t0 = null, SWAY = 650, REEL = 380;
    function frame(now) {
      if (t0 === null) t0 = now;
      var t = now - t0;
      var th = amp * Math.exp(-t / 260) * Math.cos(t / 95);
      var R = t < SWAY ? R0 : R0 * (1 - ease(Math.min(1, (t - SWAY) / REEL)));
      rig.draw(anchor.x, anchor.y, anchor.x + R * Math.sin(th), anchor.y + R * Math.cos(th));
      if (t < SWAY + REEL) requestAnimationFrame(frame);
      else rig.el.remove();
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var state = null;
    try { state = JSON.parse(sessionStorage.getItem("swing") || "null"); sessionStorage.removeItem("swing"); } catch (e) {}
    if (state && state.R) arrive(state);
  });

  var leaving = false;
  document.addEventListener("click", function (e) {
    if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html?$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname) return; // same-page anchors
    e.preventDefault();
    leaving = true;

    var from = currentSection();
    var to = sectionOf(url.pathname, null) || from; // a project page stays under its section's tab
    var anchor = tabPoint(to);
    var start;
    if (to !== from) {
      var p = tabPoint(from); start = { x: p.x, y: p.y + 30 }; // from the tab you're on
    } else {
      var r = a.getBoundingClientRect(); // from whatever you clicked
      start = { x: r.left + r.width / 2, y: Math.min(window.innerHeight - 20, Math.max(anchor.y + 30, r.top + r.height / 2)) };
    }
    document.documentElement.classList.add("is-leaving");
    var go = function () { location.href = url.href; };
    var timer = setTimeout(go, 1200); // safety net
    swingTo(start, anchor, function (R, th0) {
      try { sessionStorage.setItem("swing", JSON.stringify({ R: R, th0: th0 })); } catch (err) {}
      clearTimeout(timer); go();
    });
  });

  // coming back with the browser's back button shouldn't leave the page dimmed
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      leaving = false;
      document.documentElement.classList.remove("is-leaving");
      document.querySelectorAll(".web-swing").forEach(function (n) { n.remove(); });
    }
  });
})();

// ---------- Project hover cursor: a little web reticle ----------
document.addEventListener("DOMContentLoaded", function () {
  if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var targets = ".post-media, .post h2 a, .side-links a";
  if (!document.querySelector(targets)) return;
  document.documentElement.classList.add("has-reticle");
  var r = document.createElement("div");
  r.className = "reticle";
  r.setAttribute("aria-hidden", "true");
  r.innerHTML =
    '<svg viewBox="0 0 84 84" fill="none" stroke="currentColor" style="color:var(--accent-bright)">' +
    '<g class="ring"><circle cx="42" cy="42" r="30" stroke-width="1.2" stroke-dasharray="6 5"/></g>' +
    '<circle cx="42" cy="42" r="19" stroke-width="1" opacity=".55"/>' +
    '<path d="M42 4v14M42 66v14M4 42h14M66 42h14" stroke-width="1.4"/>' +
    '<path d="M28.6 28.6l-6-6M55.4 28.6l6-6M28.6 55.4l-6 6M55.4 55.4l6 6" stroke-width="1" opacity=".55"/>' +
    '<circle cx="42" cy="42" r="2.2" fill="currentColor" stroke="none"/></svg>' +
    '<span class="label">VIEW</span>';
  document.body.appendChild(r);
  var label = r.querySelector(".label");

  document.addEventListener("pointermove", function (e) {
    r.style.setProperty("--x", e.clientX + "px");
    r.style.setProperty("--y", e.clientY + "px");
    var t = e.target.closest && e.target.closest(targets);
    r.classList.toggle("on", !!t);
  }, { passive: true });
  document.addEventListener("pointerdown", function () { r.classList.add("press"); });
  document.addEventListener("pointerup", function () { r.classList.remove("press"); });
  document.addEventListener("mouseleave", function () { r.classList.remove("on"); });
});

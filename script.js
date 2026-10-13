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
  var inProjects = location.pathname.indexOf("/projects/") !== -1;
  document.querySelectorAll(".topnav a").forEach(function (link) {
    var target = link.getAttribute("href").split("/").pop();
    if (target === page || (inProjects && target === "projects.html")) {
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

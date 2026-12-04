// Theme toggle (remembered), mobile menu, active-section highlighting
// and the repository list (GitHub API, curated by projects.json).
(function () {
  var root = document.documentElement;
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  // Theme
  var themeBtn = document.querySelector(".theme-toggle");
  function currentTheme() { return root.dataset.theme || (media.matches ? "dark" : "light"); }
  function labelTheme() {
    if (!themeBtn) return;
    var next = currentTheme() === "dark" ? "light" : "dark";
    themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");
    themeBtn.title = "Switch to " + next + " theme";
  }
  if (themeBtn) {
    labelTheme();
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("rsb-theme", next); } catch (e) {}
      labelTheme();
    });
    if (media.addEventListener) media.addEventListener("change", labelTheme);
  }

  // Mobile menu
  var navBtn = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function closeNav() { if (navBtn) navBtn.setAttribute("aria-expanded", "false"); if (nav) nav.classList.remove("is-open"); }
  if (navBtn && nav) {
    navBtn.addEventListener("click", function () {
      var open = navBtn.getAttribute("aria-expanded") === "true";
      navBtn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
  }

  // Active section in the nav
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if ("IntersectionObserver" in window && links.length) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (byId[e.target.id]) byId[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // Repositories: every public repo from the GitHub API, curated by projects.json
  // (listed repos come first, in file order; their fields override the API's;
  // "hidden": true leaves a repo out). If the API fails, projects.json alone is shown.
  var list = document.getElementById("repo-list");
  if (!list || !window.fetch) return;
  var ORG = "RadarSignBridge";
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function fmtDate(iso) { var d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }

  Promise.all([
    getJSON("projects.json").catch(function () { return []; }),
    getJSON("https://api.github.com/orgs/" + ORG + "/repos?type=public&per_page=100").catch(function () { return null; })
  ]).then(function (res) {
    var curated = Array.isArray(res[0]) ? res[0] : [];
    var api = Array.isArray(res[1]) ? res[1] : null;
    var byName = {};
    (api || []).forEach(function (r) {
      byName[r.name.toLowerCase()] = {
        name: r.name, url: r.html_url, description: r.description || "",
        language: r.language || "", stars: r.stargazers_count, updated: r.pushed_at,
        status: r.archived ? "Archived" : "Public", tags: r.topics || []
      };
    });
    var repos = [];
    curated.forEach(function (c) {
      var key = (c.name || "").toLowerCase(), base = byName[key] || {};
      delete byName[key];
      if (c.hidden) return;
      var merged = {};
      Object.keys(base).forEach(function (k) { merged[k] = base[k]; });
      Object.keys(c).forEach(function (k) { if (c[k] !== "" && c[k] != null) merged[k] = c[k]; });
      repos.push(merged);
    });
    Object.keys(byName).map(function (k) { return byName[k]; })
      .sort(function (a, b) { return (b.updated || "").localeCompare(a.updated || ""); })
      .forEach(function (r) { repos.push(r); });

    if (api) {
      var stat = document.getElementById("stat-repos");
      if (stat) stat.textContent = String(repos.length);
      var latest = repos.map(function (r) { return r.updated || ""; }).sort().pop();
      var upd = document.getElementById("stat-updated");
      if (upd && latest) upd.textContent = fmtDate(latest);
    }
    return repos;
  }).then(function (repos) {
      if (!repos.length) return;
      list.textContent = "";
      repos.forEach(function (p) {
        var card = el("article", "card repo");
        var top = el("div", "repo-top");
        top.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h11l5 5v11H4z"/><path d="M15 4v5h5"/></svg>';
        if (p.status) top.appendChild(el("span", "badge", p.status));
        card.appendChild(top);
        var h = el("h3");
        if (p.url) { var a = el("a", "", p.name); a.href = p.url; h.appendChild(a); } else { h.textContent = p.name; }
        card.appendChild(h);
        if (p.description) card.appendChild(el("p", "", p.description));
        var meta = el("p", "repo-meta");
        if (p.language) meta.appendChild(el("span", "lang", p.language));
        (p.tags || []).forEach(function (t) { meta.appendChild(el("span", "tag", t)); });
        if (p.stars) meta.appendChild(el("span", "", "★ " + p.stars));
        if (p.updated) meta.appendChild(el("span", "", "Updated " + fmtDate(p.updated)));
        if (meta.childNodes.length) card.appendChild(meta);
        list.appendChild(card);
      });
    })
    .catch(function () { /* keep the static fallback */ });
})();

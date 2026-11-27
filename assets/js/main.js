/* Jiazhen Zhang · personal site. Plain JavaScript, no dependencies. */

(function () {
  "use strict";

  /* ---------- Theme ---------- */

  var root = document.documentElement;
  var toggle = document.querySelector("[data-theme-toggle]");
  var themeMeta = document.querySelector("[data-theme-color]");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.content = theme === "dark" ? "#10151b" : "#fbfaf7";
    if (toggle) toggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    if (persist) {
      try { localStorage.setItem("theme", theme); } catch (e) {}
    }
  }

  applyTheme(root.dataset.theme === "dark" ? "dark" : "light", false);

  if (toggle) {
    toggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  darkQuery.addEventListener("change", function (event) {
    if (!storedTheme()) applyTheme(event.matches ? "dark" : "light", false);
  });

  /* ---------- Email links (assembled here to keep the address away from scrapers) ---------- */

  document.querySelectorAll("[data-email]").forEach(function (link) {
    var parts = link.dataset.email.split("|");
    var address = parts[0] + "@" + parts[1];
    link.href = "mailto:" + address;
    var text = link.querySelector(".email-text");
    if (text) text.textContent = address;
  });

  /* ---------- News: show the newest items, collapse the rest ---------- */

  var news = document.querySelector("[data-news]");
  if (news) {
    var visible = parseInt(news.dataset.visible, 10) || 6;
    var items = news.querySelectorAll("li");
    var older = Array.prototype.slice.call(items, visible);

    if (older.length) {
      older.forEach(function (item) { item.classList.add("is-older"); });
      news.classList.add("is-collapsed");

      var more = document.createElement("button");
      more.type = "button";
      more.className = "text-button";
      more.setAttribute("aria-expanded", "false");
      more.textContent = "Show older news (" + older.length + ")";
      more.addEventListener("click", function () {
        var collapsed = news.classList.toggle("is-collapsed");
        more.setAttribute("aria-expanded", String(!collapsed));
        more.textContent = collapsed ? "Show older news (" + older.length + ")" : "Show less";
      });
      news.after(more);
    }
  }

  /* ---------- Publication filters ---------- */

  var filterGroup = document.querySelector("[data-pub-filters]");
  var pubList = document.querySelector("[data-pubs]");

  if (filterGroup && pubList) {
    var pubs = Array.prototype.slice.call(pubList.querySelectorAll(".pub"));
    var tests = {
      all: function () { return true; },
      first: function (pub) { return pub.hasAttribute("data-first"); },
      journal: function (pub) { return pub.dataset.type === "journal"; },
      conference: function (pub) { return pub.dataset.type === "conference"; }
    };

    var empty = document.createElement("p");
    empty.className = "pubs-empty";
    empty.textContent = "No publications in this category.";
    empty.hidden = true;
    pubList.after(empty);

    filterGroup.querySelectorAll("button").forEach(function (button) {
      var test = tests[button.dataset.filter];
      if (!test) return;
      var count = document.createElement("span");
      count.className = "count";
      count.textContent = pubs.filter(test).length;
      button.appendChild(count);

      button.addEventListener("click", function () {
        filterGroup.querySelectorAll("button").forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === button));
        });
        var shown = 0;
        pubs.forEach(function (pub) {
          var match = test(pub);
          pub.hidden = !match;
          if (match) shown += 1;
        });
        empty.hidden = shown > 0;
      });
    });
  }

  /* ---------- BibTeX: expand inline under the paper ---------- */

  var bibCache = {};

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      area.remove();
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  document.querySelectorAll("[data-bib]").forEach(function (button) {
    var panel = null;
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", function () {
      if (panel) {
        var open = panel.hidden;
        panel.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
        return;
      }

      panel = document.createElement("div");
      panel.className = "bib-panel";
      panel.id = "bib-" + Math.random().toString(36).slice(2, 9);
      var pre = document.createElement("pre");
      var code = document.createElement("code");
      code.textContent = "Loading…";
      pre.appendChild(code);

      var copy = document.createElement("button");
      copy.type = "button";
      copy.className = "bib-copy";
      copy.textContent = "Copy";
      copy.addEventListener("click", function () {
        copyText(code.textContent).then(function () {
          copy.textContent = "Copied";
        }, function () {
          copy.textContent = "Select and copy manually";
        });
        setTimeout(function () { copy.textContent = "Copy"; }, 1800);
      });

      var bar = document.createElement("div");
      bar.className = "bib-bar";
      var label = document.createElement("span");
      label.textContent = "BibTeX";
      bar.appendChild(label);
      bar.appendChild(copy);

      panel.appendChild(bar);
      panel.appendChild(pre);
      button.closest(".pub-links").after(panel);
      button.setAttribute("aria-controls", panel.id);
      button.setAttribute("aria-expanded", "true");

      var url = button.dataset.bib;
      var request = bibCache[url] || (bibCache[url] = fetch(url).then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.text();
      }));

      request.then(function (text) {
        code.textContent = text.trim();
      }).catch(function () {
        delete bibCache[url];
        code.textContent = "Could not load the citation. Open " + url + " directly.";
      });
    });
  });

  /* ---------- Publication figures: click to enlarge ---------- */

  var zoomButtons = document.querySelectorAll("[data-zoom]");
  if (zoomButtons.length && typeof HTMLDialogElement === "function") {
    var dialog = document.createElement("dialog");
    dialog.className = "fig-dialog";
    dialog.innerHTML =
      '<div class="fig-dialog-bar"><p></p><button type="button" class="fig-dialog-close">Close</button></div>' +
      '<div class="fig-dialog-body"><img alt=""></div>';
    document.body.appendChild(dialog);

    var dialogTitle = dialog.querySelector("p");
    var dialogImg = dialog.querySelector("img");
    var lastTrigger = null;

    dialog.querySelector(".fig-dialog-close").addEventListener("click", function () { dialog.close(); });

    // Clicking the dark backdrop (outside the panel) closes the dialog.
    dialog.addEventListener("click", function (event) {
      var r = dialog.getBoundingClientRect();
      var inside = event.clientX >= r.left && event.clientX <= r.right &&
                   event.clientY >= r.top && event.clientY <= r.bottom;
      if (!inside) dialog.close();
    });

    dialog.addEventListener("close", function () {
      if (lastTrigger) lastTrigger.focus();
    });

    zoomButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var img = button.querySelector("img");
        var title = button.closest(".pub").querySelector("h3");
        dialogImg.src = img.currentSrc || img.src;
        dialogImg.alt = img.alt;
        dialogTitle.textContent = title ? title.textContent.trim() : "";
        lastTrigger = button;
        dialog.showModal();
      });
    });
  }

  /* ---------- Highlight the nav link for the section in view ---------- */

  var navLinks = document.querySelectorAll(".site-nav a[href^='#']");
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (link) { byId[link.getAttribute("href").slice(1)] = link; });

    var lastLink = navLinks[navLinks.length - 1];
    var currentLink = null;

    function setActive(link) {
      navLinks.forEach(function (l) { l.classList.toggle("is-active", l === link); });
    }

    // The last section is short and never reaches the middle of the screen,
    // so it wins whenever the page is scrolled to the bottom.
    function refresh() {
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atBottom ? lastLink : currentLink);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && byId[entry.target.id]) currentLink = byId[entry.target.id];
      });
      refresh();
    }, { rootMargin: "-40% 0px -55% 0px" });

    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    window.addEventListener("scroll", refresh, { passive: true });
  }
})();

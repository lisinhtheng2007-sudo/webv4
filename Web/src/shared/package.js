(function () {
  "use strict";

  var STORE_KEY = "topupStore_admin_packages";
  var GAMES_KEY = "topupStore_admin_games"; // written by games-manage.js

  var DEFAULT_META = {
    mlbb: { title: "Mobile Legends: Bang Bang", currency: "Diamonds" },
    mcgg: { title: "Magic Chess: Go Go", currency: "Tokens" },
    pubg: { title: "PUBG Mobile", currency: "UC" }
  };
  // starting packages for MCGG and PUBG (MLBB is read from the HTML table): [amount, bonus, price, popular]
  var SEED = {
    mcgg: [[80, 8, 0.99, 1], [160, 16, 1.95, 1], [325, 32, 3.85, 1], [490, 49, 5.69, 0],
           [825, 82, 9.39, 0], [1680, 168, 18.59, 0], [2540, 254, 27.75, 0], [5150, 515, 54.9, 0]],
    pubg: [[60, 0, 0.89, 1], [325, 25, 4.55, 1], [660, 60, 8.95, 1],
           [1800, 300, 22.95, 0], [3850, 850, 45.99, 0], [8100, 2200, 89.5, 0]]
  };

  var uid = 0;
  function newId() { uid += 1; return "r" + Date.now().toString(36) + uid; }
  function num(v) { var n = parseFloat(String(v).replace(/,/g, "")); return isNaN(n) ? 0 : n; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"); }
  function perDollar(r) {
    var p = num(r.price), a = num(r.amount);
    return p > 0 && a > 0 ? String(Math.round((a + num(r.bonus)) / p)) : "—";
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function init() {
    var tabsWrap = document.querySelector(".game-tabs");
    var card = document.querySelector("section.card.flush");
    if (!tabsWrap || !card) {
      console.error("[packages-manage] .game-tabs or section.card.flush not found. Is this packages.html?");
      return;
    }

    var titleEl = card.querySelector(".card-head h2");
    var subEl = card.querySelector(".card-head p");
    var headActions = card.querySelectorAll(".head-actions button");
    var sortBtn = headActions[0], addBtn = headActions[1];
    var table = card.querySelector("table");
    var thAmount = table.querySelector("thead th");
    var tbody = table.querySelector("tbody");
    var saveBar = card.querySelector(".save-bar");
    var saveMsg = saveBar.querySelector("span");
    var discardBtn = saveBar.querySelectorAll("button")[0];
    var saveBtn = saveBar.querySelectorAll("button")[1];

    /* ---------- games list (tabs) ---------- */
    function gamesFromTabs() {
      // used when the Games page has never saved anything: read the 3 tabs written in the HTML
      return Array.prototype.map.call(tabsWrap.querySelectorAll('[role="tab"]'), function (t) {
        var short = t.querySelector("span").textContent.trim();
        var k = short.toLowerCase(), logo = t.querySelector(".game-logo");
        var m = (t.getAttribute("style") || "").match(/#[0-9a-f]{6}/i);
        return {
          id: k, short: short,
          titleEn: (DEFAULT_META[k] || {}).title || short,
          currency: (DEFAULT_META[k] || {}).currency || "Credits",
          color: m ? m[0] : "#6255e7",
          logo: logo
            ? { cls: Array.prototype.filter.call(logo.classList, function (c) { return c !== "game-logo"; }).join(" "), inner: logo.innerHTML.trim() }
            : { cls: "", inner: '<span class="game-logo-fallback">' + esc(short.slice(0, 4)) + "</span>" }
        };
      });
    }
    function loadGames() {
      try {
        var g = JSON.parse(localStorage.getItem(GAMES_KEY));
        if (Array.isArray(g) && g.length) return g;
      } catch (e) {}
      return null;
    }

    var firstTable = tbody.innerHTML; // MLBB rows as written in the HTML
    function rowsFromDOM() {
      return Array.prototype.map.call(tbody.querySelectorAll("tr"), function (tr) {
        var ins = tr.querySelectorAll("input");
        return {
          id: newId(), amount: ins[0].value, bonus: ins[1].value, price: ins[2].value,
          popular: tr.querySelector('input[type="checkbox"]').checked,
          sale: tr.querySelector(".toggle").classList.contains("on")
        };
      });
    }
    function seedRows(list) {
      return list.map(function (a) {
        return { id: newId(), amount: String(a[0]), bonus: a[1] ? String(a[1]) : "",
                 price: a[2].toFixed(2), popular: !!a[3], sale: true };
      });
    }

    var htmlMlbbRows = rowsFromDOM();
    var games = loadGames() || gamesFromTabs();

    var storedPkgs = null;
    try { storedPkgs = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) {}
    if (!storedPkgs || typeof storedPkgs !== "object") storedPkgs = {};

    var savedObj = {};   // last saved state
    var work = {};       // what is on screen
    var current = null;
    var sortDir = 1;
    var errorText = "";

    // give every game a list of packages (saved -> old key by short name -> starter data -> empty)
    function ensureRows(g) {
      if (savedObj[g.id]) return;
      var k = String(g.short).toLowerCase();
      var rows = storedPkgs[g.id] || (storedPkgs[k] && clone(storedPkgs[k]));
      if (!rows) rows = k === "mlbb" ? htmlMlbbRows : SEED[k] ? seedRows(SEED[k]) : [];
      savedObj[g.id] = clone(rows);
      if (!work[g.id]) work[g.id] = clone(rows);
    }
    function adoptGames() {
      games.forEach(ensureRows);
      // forget games that no longer exist
      Object.keys(work).forEach(function (k) {
        if (!games.some(function (g) { return g.id === k; })) { delete work[k]; delete savedObj[k]; }
      });
      if (!games.some(function (g) { return g.id === current; })) current = games.length ? games[0].id : null;
    }
    function stateStr(o) {
      return JSON.stringify(games.map(function (g) { return o[g.id] || []; }));
    }
    function gameOf(id) { return games.filter(function (g) { return g.id === id; })[0]; }

    // open the tab named in the link, e.g. packages.html#g1733...
    var hash = decodeURIComponent((location.hash || "").slice(1));
    adoptGames();
    if (hash && gameOf(hash)) current = hash;

    /* ---------- tabs ---------- */
    function buildTabs() {
      tabsWrap.innerHTML = games.map(function (g) {
        var on = g.id === current;
        return '<button type="button" role="tab" aria-selected="' + on + '" class="' + (on ? "active" : "") +
          '" data-game="' + esc(g.id) + '" style="--game: ' + esc(g.color) + '">' +
          '<div class="game-logo ' + esc(g.logo.cls) + '" style="--game: ' + esc(g.color) + '">' + g.logo.inner + "</div>" +
          "<span>" + esc(g.short) + "</span><small>" + (work[g.id] ? work[g.id].length : 0) + "</small></button>";
      }).join("");
    }
    tabsWrap.addEventListener("click", function (e) {
      var t = e.target.closest("[data-game]");
      if (!t) return;
      current = t.dataset.game;
      errorText = "";
      render();
    });

    /* ---------- render ---------- */
    var BIN = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path></svg>';

    function rowHTML(r) {
      return '<tr data-id="' + r.id + '">' +
        '<td><input data-f="amount" inputmode="numeric" placeholder="0" aria-label="Amount" value="' + esc(r.amount) + '" /></td>' +
        '<td><input data-f="bonus" inputmode="numeric" placeholder="—" aria-label="Bonus" value="' + esc(r.bonus) + '" /></td>' +
        '<td><div class="price-input"><span>$</span><input data-f="price" inputmode="decimal" placeholder="0.00" aria-label="Price" value="' + esc(r.price) + '" /></div></td>' +
        '<td class="muted" data-per>' + perDollar(r) + "</td>" +
        '<td class="center"><input data-f="popular" aria-label="Popular" type="checkbox"' + (r.popular ? " checked" : "") + " /></td>" +
        '<td class="center"><button type="button" data-act="sale" role="switch" aria-checked="' + r.sale + '" aria-label="On sale" class="toggle' + (r.sale ? " on" : "") + '"><i></i></button></td>' +
        '<td><button type="button" data-act="del" class="icon-button small" aria-label="Delete package">' + BIN + "</button></td>" +
        "</tr>";
    }

    function render() {
      buildTabs();
      var g = gameOf(current);
      if (!g) {
        titleEl.textContent = "No games yet";
        subEl.textContent = "Add a game on the Games page first.";
        tbody.innerHTML = '<tr><td colspan="7" class="muted" style="text-align:center;padding:28px">No games.</td></tr>';
        addBtn.disabled = sortBtn.disabled = true;
        refreshBar();
        return;
      }
      addBtn.disabled = sortBtn.disabled = false;
      titleEl.textContent = g.titleEn;
      subEl.textContent = "Prices in USD · amounts in " + g.currency +
        '. Popular packages also appear in the "Popular choices" row.';
      thAmount.textContent = "Amount (" + g.currency + ")";
      var rows = work[current];
      tbody.innerHTML = rows.length
        ? rows.map(rowHTML).join("")
        : '<tr><td colspan="7" class="muted" style="text-align:center;padding:28px">No packages yet. Click "Add package".</td></tr>';
      sortBtn.textContent = "Sort by amount " + (sortDir === 1 ? "↑" : "↓");
      refreshBar();
    }

    function refreshBar() {
      var dirty = stateStr(work) !== stateStr(savedObj);
      saveBar.classList.toggle("visible", dirty);
      discardBtn.disabled = !dirty;
      saveBtn.disabled = !dirty;
      if (errorText) {
        saveMsg.className = "form-error";
        saveMsg.textContent = errorText;
      } else {
        saveMsg.className = "";
        saveMsg.textContent = dirty ? "You have unsaved changes" : "All changes saved";
      }
    }
    function rowById(id) {
      return (work[current] || []).filter(function (r) { return r.id === id; })[0];
    }

    /* ---------- sort ---------- */
    sortBtn.type = "button";
    sortBtn.addEventListener("click", function () {
      if (!work[current]) return;
      work[current].sort(function (a, b) { return (num(a.amount) - num(b.amount)) * sortDir; });
      sortDir = -sortDir;
      render();
    });

    /* ---------- add (popup) ---------- */
    var style = document.createElement("style");
    style.textContent =
      "#pkg-modal .modal-card{width:min(520px,100%);max-height:calc(100vh - 40px);overflow-y:auto}" +
      "#pkg-modal .pkg-sub{margin:0 0 4px;color:var(--muted);font-size:13px}" +
      "#pkg-modal .pkg-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}" +
      "#pkg-modal .pkg-grid label{display:grid;gap:6px}" +
      "#pkg-modal .pkg-grid label>span{color:var(--muted);font-size:11px;font-weight:700}" +
      "#pkg-modal .pkg-grid input[type=text]{height:40px;padding:0 12px;color:var(--text);border:1px solid var(--border);border-radius:10px;background:var(--surface);font-size:13px;width:100%}" +
      "#pkg-modal .pkg-grid input[type=text]:focus{outline:none;border-color:var(--primary)}" +
      "#pkg-modal .pkg-grid input.bad{border-color:#e5484d}" +
      "#pkg-modal .pkg-check{display:flex!important;align-items:center;gap:9px;font-size:13px;font-weight:600}" +
      "#pkg-modal .pkg-check input{width:17px;height:17px;accent-color:var(--primary)}" +
      "#pkg-modal .pkg-per{padding:10px 12px;border-radius:10px;background:var(--surface-soft);color:var(--muted);font-size:12px;font-weight:600}" +
      "#pkg-modal .pkg-actions{display:flex;align-items:center;gap:10px;margin-top:22px}" +
      "#pkg-modal .pkg-error{margin:12px 0 0;color:#dd5260;font-size:12px;min-height:16px}";
    document.head.appendChild(style);

    var pm = document.createElement("div");
    pm.className = "modal-backdrop";
    pm.id = "pkg-modal";
    pm.hidden = true;
    pm.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="pkg-title">' +
        '<button type="button" class="modal-close" aria-label="Close">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>' +
        "</button>" +
        '<h2 id="pkg-title">Add package</h2>' +
        '<p class="pkg-sub"></p>' +
        "<form novalidate>" +
          '<div class="pkg-grid">' +
            '<label><span class="pkg-amount-label">Amount</span><input type="text" name="amount" inputmode="numeric" placeholder="e.g. 86" autocomplete="off" /></label>' +
            '<label><span>Bonus (optional)</span><input type="text" name="bonus" inputmode="numeric" placeholder="e.g. 8" autocomplete="off" /></label>' +
            '<label><span>Price (USD)</span><input type="text" name="price" inputmode="decimal" placeholder="e.g. 1.49" autocomplete="off" /></label>' +
            '<label><span>Per $1 (auto)</span><div class="pkg-per">—</div></label>' +
            '<label class="pkg-check"><input type="checkbox" name="popular" /><span style="font-size:13px;color:inherit">Popular</span></label>' +
            '<label class="pkg-check"><input type="checkbox" name="sale" checked /><span style="font-size:13px;color:inherit">On sale</span></label>' +
          "</div>" +
          '<p class="pkg-error" role="alert"></p>' +
          '<div class="pkg-actions"><span class="spacer"></span>' +
            '<button type="button" class="secondary-button pkg-cancel">Cancel</button>' +
            '<button type="submit" class="primary-button">Add package</button>' +
          "</div>" +
        "</form>" +
      "</div>";
    document.body.appendChild(pm);

    var pForm = pm.querySelector("form");
    var pAmount = pForm.elements.amount, pBonus = pForm.elements.bonus, pPrice = pForm.elements.price;
    var pPopular = pForm.elements.popular, pSale = pForm.elements.sale;
    var pPer = pm.querySelector(".pkg-per"), pErr = pm.querySelector(".pkg-error");

    function closePkgModal() { pm.hidden = true; }
    function openPkgModal() {
      var g = gameOf(current);
      if (!g) return;
      pm.querySelector("h2").textContent = "Add package · " + g.short;
      pm.querySelector(".pkg-sub").textContent = "Prices in USD · amounts in " + g.currency + ".";
      pm.querySelector(".pkg-amount-label").textContent = "Amount (" + g.currency + ")";
      pForm.reset();
      pSale.checked = true;
      pPer.textContent = "—";
      pErr.textContent = "";
      [pAmount, pBonus, pPrice].forEach(function (i) { i.classList.remove("bad"); });
      pm.hidden = false;
      pAmount.focus();
    }
    function updatePer() {
      pPer.textContent = perDollar({ amount: pAmount.value, bonus: pBonus.value, price: pPrice.value });
    }
    pAmount.addEventListener("input", function () { pAmount.value = pAmount.value.replace(/\D/g, ""); pAmount.classList.remove("bad"); updatePer(); });
    pBonus.addEventListener("input", function () { pBonus.value = pBonus.value.replace(/\D/g, ""); updatePer(); });
    pPrice.addEventListener("input", function () {
      pPrice.value = pPrice.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
      pPrice.classList.remove("bad"); updatePer();
    });
    pm.querySelector(".modal-close").addEventListener("click", closePkgModal);
    pm.querySelector(".pkg-cancel").addEventListener("click", closePkgModal);
    pm.addEventListener("click", function (e) { if (e.target === pm) closePkgModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pm.hidden) closePkgModal(); });

    pForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var amount = num(pAmount.value), price = num(pPrice.value);
      pAmount.classList.toggle("bad", amount <= 0);
      pPrice.classList.toggle("bad", price <= 0);
      if (amount <= 0 || price <= 0) {
        pErr.textContent = "Please enter an amount and a price above 0.";
        (amount <= 0 ? pAmount : pPrice).focus();
        return;
      }
      if (work[current].some(function (r) { return num(r.amount) === amount; })) {
        pAmount.classList.add("bad");
        pErr.textContent = "This game already has a package with that amount.";
        pAmount.focus();
        return;
      }
      var r = {
        id: newId(), amount: String(amount),
        bonus: pBonus.value ? String(num(pBonus.value)) : "",
        price: price.toFixed(2), popular: pPopular.checked, sale: pSale.checked
      };
      work[current].push(r);
      errorText = "";
      closePkgModal();
      render();
      var tr = tbody.querySelector('tr[data-id="' + r.id + '"]');
      if (tr && tr.scrollIntoView) tr.scrollIntoView({ block: "center", behavior: "smooth" });
    });
    addBtn.type = "button";
    addBtn.addEventListener("click", openPkgModal);

    /* ---------- table: typing, checkbox, on-sale, delete ---------- */
    tbody.addEventListener("input", function (e) {
      var inp = e.target, tr = inp.closest("tr");
      if (!tr || !inp.dataset.f) return;
      var r = rowById(tr.dataset.id);
      if (!r) return;
      var f = inp.dataset.f;
      if (f === "popular") {
        r.popular = inp.checked;
      } else {
        inp.value = f === "price"
          ? inp.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1")
          : inp.value.replace(/\D/g, "");
        r[f] = inp.value;
        inp.style.borderColor = "";
        tr.querySelector("[data-per]").textContent = perDollar(r);
      }
      errorText = "";
      refreshBar();
    });
    tbody.addEventListener("focusout", function (e) {
      var inp = e.target;
      if (inp.dataset && inp.dataset.f === "price" && inp.value !== "") {
        var r = rowById(inp.closest("tr").dataset.id);
        inp.value = num(inp.value).toFixed(2);
        if (r) { r.price = inp.value; refreshBar(); }
      }
    });
    tbody.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-act]");
      if (!btn) return;
      var r = rowById(btn.closest("tr").dataset.id);
      if (!r) return;
      if (btn.dataset.act === "sale") {
        r.sale = !r.sale;
        btn.classList.toggle("on", r.sale);
        btn.setAttribute("aria-checked", String(r.sale));
        refreshBar();
      } else if (btn.dataset.act === "del") {
        work[current] = work[current].filter(function (x) { return x.id !== r.id; });
        errorText = "";
        render();
      }
    });

    /* ---------- save / discard ---------- */
    discardBtn.type = "button";
    discardBtn.addEventListener("click", function () {
      work = clone(savedObj);
      errorText = "";
      render();
    });

    function syncGamesPage() {
      // keeps "Packages" and "Price range" on the Games page in step
      try {
        var list = JSON.parse(localStorage.getItem(GAMES_KEY));
        if (!Array.isArray(list)) return;
        list.forEach(function (g) {
          var rows = work[g.id];
          if (!rows) return;
          var prices = rows.map(function (r) { return num(r.price); }).filter(function (p) { return p > 0; });
          g.packages = String(rows.length);
          g.priceRange = prices.length
            ? "$" + Math.min.apply(null, prices).toFixed(2) + "–$" + Math.max.apply(null, prices).toFixed(2)
            : "—";
        });
        localStorage.setItem(GAMES_KEY, JSON.stringify(list));
      } catch (e) {}
    }

    saveBtn.type = "button";
    saveBtn.addEventListener("click", function () {
      var bad = null;
      games.some(function (g) {
        return (work[g.id] || []).some(function (r) {
          if (num(r.amount) <= 0 || num(r.price) <= 0) { bad = { game: g.id, row: r }; return true; }
          return false;
        });
      });
      if (bad) {
        current = bad.game;
        errorText = "Every package needs an amount and a price above 0.";
        render();
        var tr = tbody.querySelector('tr[data-id="' + bad.row.id + '"]');
        if (tr) {
          var ins = tr.querySelectorAll("input[data-f]");
          if (num(bad.row.amount) <= 0) ins[0].style.borderColor = "#e5484d";
          if (num(bad.row.price) <= 0) ins[2].style.borderColor = "#e5484d";
          (num(bad.row.amount) <= 0 ? ins[0] : ins[2]).focus();
        }
        return;
      }
      var out = {};
      games.forEach(function (g) { out[g.id] = work[g.id] || []; });
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(out));
      } catch (e) {
        errorText = "Could not save (browser storage is full or blocked).";
        refreshBar();
        return;
      }
      savedObj = clone(out);
      storedPkgs = clone(out);
      errorText = "";
      syncGamesPage();
      refreshBar();
      saveMsg.textContent = "Saved ✓";
    });

    window.addEventListener("beforeunload", function (e) {
      if (stateStr(work) !== stateStr(savedObj)) { e.preventDefault(); e.returnValue = ""; }
    });

    // Games page changed in another tab -> update the tabs here
    window.addEventListener("storage", function (e) {
      if (e.key !== GAMES_KEY) return;
      var g = loadGames();
      if (!g) return;
      games = g;
      adoptGames();
      render();
    });

    render();
    console.log("[packages-manage] ready (" + games.length + " games)");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
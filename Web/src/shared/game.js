//Game manage

(function () {
  "use strict";

  var STORE_KEY = "topupStore_admin_games";
  var MAX_LOGO = 600 * 1024;

  document.addEventListener("DOMContentLoaded", function () {
    var grid = document.querySelector(".admin-game-grid");
    var modal = document.getElementById("modal-game");
    if (!grid || !modal) return;

    var form = modal.querySelector("form");
    var titleEl = modal.querySelector("h2");
    var subEl = modal.querySelector(".modal-sub");
    var closeIcon = modal.querySelector(".modal-close");
    var cancelBtn = modal.querySelector(".modal-actions .secondary-button");
    var submitBtn = modal.querySelector('.modal-actions [type="submit"]');
    var actions = modal.querySelector(".modal-actions");
    var addBtn = document.querySelector(".toolbar .primary-button");
    var note = document.querySelector(".toolbar-note");

    var textInputs = form.querySelectorAll(".form-grid > label > input");
    var shortIn = textInputs[0], currencyIn = textInputs[1], titleEnIn = textInputs[2], titleKmIn = textInputs[3];
    var colorPicker = form.querySelector('.color-field input[type="color"]');
    var colorText = form.querySelector('.color-field input:not([type="color"])');
    var checks = form.querySelectorAll('.check-stack input[type="checkbox"]');
    var askServerIn = checks[0], visibleIn = checks[1];
    var fileIn = form.querySelector('input[type="file"]');
    var preview = form.querySelector(".logo-row .game-logo");

    [shortIn, currencyIn, titleEnIn].forEach(function (i) { i.required = true; });

    /* ---------- helpers ---------- */
    function lang() { return document.documentElement.lang === "km" ? "km" : "en"; }
    function T(en, km) { return lang() === "km" ? km : en; }
    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
    function setBi(el, en, km) {
      if (!el) return;
      el.dataset.en = en; el.dataset.km = km;
      el.textContent = T(en, km);
    }

    /* ---------- data ---------- */
    var games = [];
    var editingId = null;     // null = adding
    var pendingLogo = null;   // {cls, inner} chosen in the popup

    function readFromDOM() {
      return Array.prototype.map.call(grid.querySelectorAll(".admin-game"), function (card, i) {
        var logo = card.querySelector(".game-logo");
        var dds = card.querySelectorAll(".admin-game-meta dd");
        var cur = dds[0];
        var cls = Array.prototype.filter.call(logo.classList, function (c) { return c !== "game-logo"; }).join(" ");
        var short = card.querySelector(".kicker").textContent.trim();
        return {
          id: short.toLowerCase() + "-" + i,
          short: short,
          titleEn: card.querySelector("h3").textContent.trim(),
          titleKm: card.querySelector(".admin-game-top p").textContent.trim(),
          currency: cur.textContent.trim(),
          currencyKm: cur.dataset.km || cur.textContent.trim(),
          packages: dds[1].textContent.trim(),
          priceRange: dds[2].textContent.trim(),
          orders: dds[3].textContent.trim(),
          color: (card.getAttribute("style") || "").match(/#[0-9a-f]{6}/i)
            ? card.getAttribute("style").match(/#[0-9a-f]{6}/i)[0] : "#6255e7",
          askServer: true,
          visible: card.querySelector(".toggle").classList.contains("on"),
          logo: { cls: cls, inner: logo.innerHTML.trim() }
        };
      });
    }
    function load() {
      try {
        var saved = JSON.parse(localStorage.getItem(STORE_KEY));
        if (Array.isArray(saved) && saved.length) return saved;
      } catch (e) {}
      return readFromDOM();
    }
    function save() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(games)); }
      catch (e) { alert("Could not save (storage full?). Try a smaller logo."); }
    }

    /* ---------- render ---------- */
    var ICON_EDIT = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"></path><path d="m13.5 6.5 4 4"></path></svg>';
    var ICON_PKG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"></path><circle cx="8" cy="8" r="1.5"></circle></svg>';

    function cardHTML(g) {
      var cur = T(g.currency, g.currencyKm || g.currency);
      return '' +
      '<article class="card admin-game" data-id="' + esc(g.id) + '" style="--game: ' + esc(g.color) + '">' +
        '<div class="admin-game-top">' +
          '<div class="game-logo ' + esc(g.logo.cls) + '" style="--game: ' + esc(g.color) + '">' + g.logo.inner + '</div>' +
          '<div><span class="kicker">' + esc(g.short) + '</span><h3>' + esc(g.titleEn) + '</h3><p>' + esc(g.titleKm) + '</p></div>' +
          '<button type="button" role="switch" aria-checked="' + g.visible + '" aria-label="Show ' + esc(g.short) + ' in store" class="toggle' + (g.visible ? ' on' : '') + '"><i></i></button>' +
        '</div>' +
        '<dl class="admin-game-meta">' +
          '<div><dt data-en="Currency" data-km="រូបិយប័ណ្ណ">' + T("Currency", "រូបិយប័ណ្ណ") + '</dt><dd data-en="' + esc(g.currency) + '" data-km="' + esc(g.currencyKm || g.currency) + '">' + esc(cur) + '</dd></div>' +
          '<div><dt data-en="Packages" data-km="កញ្ចប់">' + T("Packages", "កញ្ចប់") + '</dt><dd>' + esc(g.packages) + '</dd></div>' +
          '<div><dt data-en="Price range" data-km="ចន្លោះតម្លៃ">' + T("Price range", "ចន្លោះតម្លៃ") + '</dt><dd>' + esc(g.priceRange) + '</dd></div>' +
          '<div><dt data-en="Orders" data-km="ការបញ្ជាទិញ">' + T("Orders", "ការបញ្ជាទិញ") + '</dt><dd>' + esc(g.orders) + '</dd></div>' +
        '</dl>' +
        '<div class="admin-game-actions">' +
          '<button type="button" class="secondary-button" data-action="edit">' + ICON_EDIT + ' <span data-en="Edit" data-km="កែសម្រួល">' + T("Edit", "កែសម្រួល") + '</span></button>' +
          '<button type="button" class="secondary-button" data-action="packages">' + ICON_PKG + ' <span data-en="Packages" data-km="កញ្ចប់">' + T("Packages", "កញ្ចប់") + '</span></button>' +
        '</div>' +
      '</article>';
    }

    function render() {
      grid.innerHTML = games.map(cardHTML).join("");
      var shown = games.filter(function (g) { return g.visible; }).length;
      if (note) {
        note.dataset.en = shown + " of " + games.length + " games visible in the store";
        note.dataset.km = "ហ្គេម " + shown + " ក្នុងចំណោម " + games.length + " កំពុងបង្ហាញក្នុងហាង";
        note.textContent = note.dataset[lang()];
      }
    }

    /* ---------- popup ---------- */
    function setPreview(logo, short, color) {
      preview.className = "game-logo game-logo-preview " + (logo ? logo.cls : "");
      preview.style.setProperty("--game", color);
      preview.innerHTML = logo ? logo.inner
        : '<span class="game-logo-fallback">' + esc((short || "NE").toUpperCase().slice(0, 4)) + "</span>";
    }
    function currentColor() {
      return /^#[0-9a-f]{6}$/i.test(colorText.value.trim()) ? colorText.value.trim() : colorPicker.value;
    }
    function removeDeleteBtn() {
      var old = actions.querySelector(".delete-game-btn");
      if (old) old.remove();
    }

    function openModal(game) {
      editingId = game ? game.id : null;
      pendingLogo = game ? game.logo : null;
      fileIn.value = "";
      removeDeleteBtn();

      if (game) {
        setBi(titleEl, "Edit " + game.short, "កែសម្រួល " + game.short);
        setBi(subEl, "Change the game details, then save.", "កែប្រែព័ត៌មានហ្គេម រួចរក្សាទុក។");
        setBi(submitBtn, "Save changes", "រក្សាទុកការកែប្រែ");
        shortIn.value = game.short;
        currencyIn.value = game.currency;
        titleEnIn.value = game.titleEn;
        titleKmIn.value = game.titleKm;
        colorPicker.value = game.color; colorText.value = game.color;
        askServerIn.checked = game.askServer !== false;
        visibleIn.checked = game.visible;
        setPreview(game.logo, game.short, game.color);

        var del = document.createElement("button");
        del.type = "button";
        del.className = "secondary-button delete-game-btn";
        del.style.cssText = "color:#e5484d;border-color:#e5484d;";
        del.dataset.en = "Delete game"; del.dataset.km = "លុបហ្គេម";
        del.textContent = T("Delete game", "លុបហ្គេម");
        actions.insertBefore(del, actions.firstChild);
      } else {
        setBi(titleEl, "Add a game", "បន្ថែមហ្គេម");
        setBi(subEl, "Add the game, then set up its packages and prices.", "បន្ថែមហ្គេម រួចកំណត់កញ្ចប់ និងតម្លៃរបស់វា។");
        setBi(submitBtn, "Add game", "បន្ថែមហ្គេម");
        form.reset();
        shortIn.value = currencyIn.value = titleEnIn.value = titleKmIn.value = "";
        colorPicker.value = "#6255e7"; colorText.value = "#6255e7";
        askServerIn.checked = true; visibleIn.checked = true;
        setPreview(null, "", "#6255e7");
      }
      modal.hidden = false;
      shortIn.focus();
    }
    function closeModal() { modal.hidden = true; editingId = null; pendingLogo = null; }

    /* ---------- events ---------- */
    if (addBtn) addBtn.addEventListener("click", function () { openModal(null); });
    closeIcon.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });

    // Edit / Packages buttons and the show-hide switch (event delegation)
    grid.addEventListener("click", function (e) {
      var card = e.target.closest(".admin-game");
      if (!card) return;
      var game = games.filter(function (g) { return g.id === card.dataset.id; })[0];
      if (!game) return;

      if (e.target.closest(".toggle")) {
        game.visible = !game.visible;
        save(); render();
        return;
      }
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      if (btn.dataset.action === "edit") openModal(game);
      if (btn.dataset.action === "packages") location.href = "./packages.html";
    });

    // Delete (button is created while editing)
    actions.addEventListener("click", function (e) {
      if (!e.target.closest(".delete-game-btn")) return;
      var g = games.filter(function (x) { return x.id === editingId; })[0];
      if (!g) return;
      if (!confirm("Delete " + g.short + "? This cannot be undone.")) return;
      games = games.filter(function (x) { return x.id !== editingId; });
      save(); render(); closeModal();
    });

    // live preview
    shortIn.addEventListener("input", function () {
      if (!pendingLogo) setPreview(null, shortIn.value, currentColor());
    });
    colorPicker.addEventListener("input", function () {
      colorText.value = colorPicker.value;
      preview.style.setProperty("--game", colorPicker.value);
    });
    colorText.addEventListener("input", function () {
      if (/^#[0-9a-f]{6}$/i.test(colorText.value.trim())) {
        colorPicker.value = colorText.value.trim();
        preview.style.setProperty("--game", colorText.value.trim());
      }
    });

    // logo upload
    fileIn.addEventListener("change", function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { alert("Please choose a PNG, JPG or WebP image."); fileIn.value = ""; return; }
      if (f.size > MAX_LOGO) { alert("Logo must be under 600 KB."); fileIn.value = ""; return; }
      var reader = new FileReader();
      reader.onload = function () {
        pendingLogo = { cls: "", inner: '<img alt="' + esc(shortIn.value || "Game") + ' logo" src="' + reader.result + '" />' };
        setPreview(pendingLogo, shortIn.value, currentColor());
      };
      reader.readAsDataURL(f);
    });

    // save (add or edit)
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var short = shortIn.value.trim();
      var data = {
        short: short,
        currency: currencyIn.value.trim(),
        titleEn: titleEnIn.value.trim(),
        titleKm: titleKmIn.value.trim() || titleEnIn.value.trim(),
        color: currentColor(),
        askServer: askServerIn.checked,
        visible: visibleIn.checked
      };
      var logo = pendingLogo || {
        cls: "",
        inner: '<span class="game-logo-fallback">' + esc(short.toUpperCase().slice(0, 4)) + "</span>"
      };

      if (editingId) {
        var g = games.filter(function (x) { return x.id === editingId; })[0];
        if (!g) return;
        var curKm = (data.currency === g.currency) ? g.currencyKm : data.currency;
        Object.assign(g, data, { currencyKm: curKm });
        // keep a text-only logo in sync with the short name
        g.logo = (pendingLogo === g.logo && /game-logo-fallback/.test(g.logo.inner))
          ? { cls: "", inner: logo.inner } : logo;
      } else {
        games.push(Object.assign({
          id: "g" + Date.now(),
          currencyKm: data.currency,
          packages: "0", priceRange: "—", orders: "0",
          logo: logo
        }, data));
      }
      save(); render(); closeModal();
    });

    // re-render cards when the language button is pressed so new cards translate too
    var langBtn = document.querySelector(".language-button");
    if (langBtn) langBtn.addEventListener("click", function () { setTimeout(render, 0); });

    games = load();
    render();
  });
})();
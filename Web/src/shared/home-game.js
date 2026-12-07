// ADDED: Sync home page game cards with games saved in admin/games.html
(function () {
  "use strict";

  // ADDED: Same localStorage key used by shared/admin/game.js
  var ADMIN_GAMES_KEY = "topupStore_admin_games";

  document.addEventListener("DOMContentLoaded", function () {
    var grid = document.querySelector(".game-grid");
    if (!grid) {
      return;
    }

    // ADDED: Keep original static cards before localStorage has admin games
    var defaultCardsHTML = grid.innerHTML;

    function currentLang() {
      if (document.documentElement.lang === "km") {
        return "km";
      }
      return "en";
    }

    function escapeText(value) {
      return String(value || "").replace(/[&<>"']/g, function (char) {
        if (char === "&") return "&amp;";
        if (char === "<") return "&lt;";
        if (char === ">") return "&gt;";
        if (char === '"') return "&quot;";
        return "&#39;";
      });
    }

    function fixLogoPath(logoHtml) {
      return String(logoHtml || "").replace(/(src=["'])\.\.\/\.\.\//g, "$1../");
    }

    function isPresetGame(game) {
      var code = String(game.short || "").trim().toUpperCase();
      return code === "MLBB" || code === "MCGG" || code === "PUBG";
    }

    function getGameLink(game) {
      var code = String(game.short || game.id || "").trim().toLowerCase();

      if (code === "mlbb") {
        return "../mlbb/indexl.html";
      }
      if (code === "mcgg") {
        return "../mcgg/indexl.html";
      }
      if (code === "pubg") {
        return "../pubg/index.html";
      }

      // ADDED: Fallback route for newly added games
      return "#";
    }

    // ADDED: Build one game card using your existing home.css card structure
    function buildGameCardHTML(game, href, titleText) {
      var color = /^#[0-9a-f]{6}$/i.test(game.color || "")
        ? game.color
        : "#5b7cff";

      var fallbackCode = String(game.short || "GM")
        .toUpperCase()
        .slice(0, 4);

      var logoInner = game.logo && game.logo.inner
      ? fixLogoPath(game.logo.inner)
      : '<span class="game-logo-fallback">' + escapeText(fallbackCode) + "</span>";

      var logoExtraClass = game.logo && game.logo.cls
        ? " " + escapeText(game.logo.cls)
        : "";

      return (
        '<a href="' + escapeText(href) + '" class="game-card" style="--game: ' + escapeText(color) + ';">' +
          '<div class="game-art">' +
            '<div class="game-logo game-logo-large' + logoExtraClass + '">' +
              logoInner +
            "</div>" +
          "</div>" +
          '<div class="game-card-info">' +
            "<div>" +
              "<span>" + escapeText(game.short) + "</span>" +
              "<h3>" + escapeText(titleText) + "</h3>" +
            "</div>" +
            '<span class="card-arrow">' +
              '<svg width="19" height="19" viewBox="0 0 24 24"><path d="M5 12h14M14 7l5 5-5 5"></path></svg>' +
            "</span>" +
          "</div>" +
        "</a>"
      );
    }

    // ADDED: Update preset cards and append new visible games from localStorage
    function syncHomeGames() {
      var storedGames = null;

      try {
        var parsed = JSON.parse(localStorage.getItem(ADMIN_GAMES_KEY));
        if (Array.isArray(parsed) && parsed.length > 0) {
          storedGames = parsed;
        }
      } catch (err) {
        storedGames = null;
      }

      if (!storedGames) {
        grid.innerHTML = defaultCardsHTML;
        return;
      }

      var lang = currentLang();
      var tempContainer = document.createElement("div");
      tempContainer.innerHTML = defaultCardsHTML;

      var newGamesHTML = storedGames
        .filter(function (game) {
          return game && game.visible !== false && !isPresetGame(game);
        })
        .map(function (game) {
          var titleText = lang === "km"
            ? (game.titleKm || game.titleEn || game.short)
            : (game.titleEn || game.titleKm || game.short);

          return buildGameCardHTML(game, getGameLink(game), titleText);
        })
        .join("");

      grid.innerHTML = tempContainer.innerHTML + newGamesHTML;
    }

    syncHomeGames();

    // ADDED: Re-render if another tab updates localStorage
    window.addEventListener("storage", function (event) {
      if (event.key === ADMIN_GAMES_KEY) {
        syncHomeGames();
      }
    });
  });
})();
//Order filter
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var statusSelect = document.querySelector('select[aria-label="Status"]');
    var gameSelect   = document.querySelector('select[aria-label="Game"]');
    var searchInput  = document.querySelector(".search-field input");
    var counter      = document.querySelector(".result-count");
    var tbody        = document.querySelector(".data-table tbody");
    if (!tbody) return;

    var rows = Array.prototype.slice.call(tbody.querySelectorAll("tr"));

    // read each row's game + status once
    var data = rows.map(function (row) {
      var game = (row.querySelector(".cell-game") || {}).textContent || "";
      var badge = row.querySelector(".status-badge");
      var status = "";
      if (badge) {
        status = badge.classList.contains("status-pending") ? "pending" :
                 badge.classList.contains("status-completed") ? "completed" : "";
      }
      return {
        row: row,
        game: game.trim().toLowerCase(),           // "mlbb" | "mcgg" | "pubg"
        status: status,                            // "pending" | "completed"
        text: row.textContent.replace(/\s+/g, " ").toLowerCase()
      };
    });

    // "No orders found" row (shown when nothing matches)
    var emptyRow = document.createElement("tr");
    emptyRow.hidden = true;
    emptyRow.innerHTML =
      '<td colspan="9" style="text-align:center;padding:32px;opacity:.7">No orders found.</td>';
    tbody.appendChild(emptyRow);

    // keep the numbers in the dropdown and sidebar correct, e.g. "Pending (4)"
    function updateOptionCounts() {
      var pending = data.filter(function (d) { return d.status === "pending"; }).length;
      var completed = data.filter(function (d) { return d.status === "completed"; }).length;
      if (statusSelect) {
        Array.prototype.forEach.call(statusSelect.options, function (o) {
          if (o.value === "pending") o.textContent = "Pending (" + pending + ")";
          if (o.value === "completed") o.textContent = "Completed (" + completed + ")";
        });
      }
      var badge = document.querySelector('.admin-sidebar a[data-section="orders"] b');
      if (badge) badge.textContent = pending;
    }

    function applyFilters() {
      var status = statusSelect ? statusSelect.value : "all";
      var game   = gameSelect ? gameSelect.value : "all";
      var query  = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var shown  = 0;

      data.forEach(function (d) {
        var ok =
          (status === "all" || d.status === status) &&
          (game === "all" || d.game === game) &&
          (query === "" || d.text.indexOf(query) !== -1);
        d.row.hidden = !ok;
        d.row.style.display = ok ? "" : "none";
        if (ok) shown++;
      });

      emptyRow.hidden = shown !== 0;
      emptyRow.style.display = shown === 0 ? "" : "none";
      if (counter) counter.textContent = shown + (shown === 1 ? " order" : " orders");
    }

    if (statusSelect) statusSelect.addEventListener("change", applyFilters);
    if (gameSelect)   gameSelect.addEventListener("change", applyFilters);
    if (searchInput)  searchInput.addEventListener("input", applyFilters);

    updateOptionCounts();
    applyFilters();
  });
})();

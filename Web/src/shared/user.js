(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {

    const tbody = document.querySelector(".data-table tbody");
    const searchInput = document.querySelector(".search-field input");
    const roleSelect = document.querySelector('select[aria-label="Role"]');
    const counter = document.querySelector(".result-count");
    const addButton = document.querySelector(".toolbar .primary-button");
    const modal = document.getElementById("modal-user");
    const form = modal.querySelector("form");

    if (!tbody) return;

    const STORAGE_KEY = "topupStoreUsers";

    // Get information from the existing HTML table
    function getInitialUsers() {
      return Array.from(tbody.querySelectorAll("tr")).map(function (row) {

        const userCell = row.querySelector(".cell-user");
        const roleBadge = row.querySelector(".role-badge");
        const statusBadge = row.querySelector(".pill");
        const cells = row.querySelectorAll("td");

        const nameElement = userCell.querySelector("span:last-child");
        const emailElement = nameElement.querySelector("small");

        return {
          name: nameElement.childNodes[0].textContent.trim(),
          email: emailElement.textContent.trim(),
          role: roleBadge.classList.contains("role-admin")
            ? "admin" : "customer",
          status: statusBadge.classList.contains("suspended")
            ? "suspended" : "active",
          orders: cells[3].textContent.trim(),
          spent: cells[4].textContent.trim(),
          joined: cells[5].textContent.trim()
        };
      });
    }

    // Load saved users or use the existing HTML users
    let users;

    try {
      const savedUsers = localStorage.getItem(STORAGE_KEY);
      users = savedUsers
        ? JSON.parse(savedUsers)
        : getInitialUsers();
    } catch (error) {
      users = getInitialUsers();
    }

    function saveUsers() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    }

    function getInitial(name) {
      return name.charAt(0).toUpperCase();
    }

    // Create a user row
    function createRow(user) {

      const isAdmin = user.role === "admin";
      const isActive = user.status === "active";
      const isCurrentAdmin = user.email === "admin@topupstore.com";

      const row = document.createElement("tr");

      if (!isActive) {
        row.classList.add("inactive");
      }

      row.innerHTML = `
        <td>
          <span class="cell-user">
            <span class="avatar">${getInitial(user.name)}</span>
            <span>
              ${escapeHTML(user.name)}
              ${isCurrentAdmin ? '<em class="you">You</em>' : ""}
              <small>${escapeHTML(user.email)}</small>
            </span>
          </span>
        </td>

        <td>
          <span class="role-badge ${isAdmin ? "role-admin" : "role-customer"}">
            ${isAdmin ? "Admin" : "Customer"}
          </span>
        </td>

        <td>
          <span class="pill ${isActive ? "active" : "suspended"}">
            ${isActive ? "✓ Active" : "♙ Suspended"}
          </span>
        </td>

        <td class="num">${escapeHTML(user.orders)}</td>
        <td class="num">${escapeHTML(user.spent)}</td>
        <td>${escapeHTML(user.joined)}</td>

        <td>
          <div class="row-actions">
            ${isCurrentAdmin ? "" : `
              <button type="button" class="text-button" data-action="role">
                Change role
              </button>

              <button type="button"
                class="icon-button small"
                aria-label="Delete ${escapeHTML(user.name)}"
                data-action="delete">
                <svg width="15" height="15" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="1.8"
                  stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>
                </svg>
              </button>
            `}
          </div>
        </td>
      `;

      return row;
    }

    // Prevent HTML injection when displaying user information
    function escapeHTML(value) {
      return String(value).replace(/[&<>"']/g, function (char) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[char];
      });
    }

    // Display all users
    function renderUsers() {

      tbody.innerHTML = "";

      users.forEach(function (user) {
        tbody.appendChild(createRow(user));
      });

      applyFilters();
    }

    // Search and filter users
    function applyFilters() {

      const keyword = searchInput.value.trim().toLowerCase();
      const selectedRole = roleSelect.value;

      let shown = 0;

      Array.from(tbody.querySelectorAll("tr")).forEach(function (row) {

        const text = row.textContent.toLowerCase();

        const matchesSearch = text.includes(keyword);

        const userRole = row.querySelector(".role-badge")
          .classList.contains("role-admin") ? "admin" : "customer";

        const matchesRole =
          selectedRole === "all" || selectedRole === userRole;

        const visible = matchesSearch && matchesRole;

        row.hidden = !visible;
        row.style.display = visible ? "" : "none";

        if (visible) shown++;
      });

      counter.textContent =
        shown + (shown === 1 ? " user" : " users");
    }

    // Open Add User modal
    addButton.addEventListener("click", function () {
      modal.hidden = false;
    });

    // Close modal
    function closeModal() {
      modal.hidden = true;
      form.reset();
    }

    modal.querySelectorAll(".modal-close, .secondary-button")
      .forEach(function (button) {
        button.addEventListener("click", closeModal);
      });

    // Add new user
    form.addEventListener("submit", function (event) {

      event.preventDefault();

      const inputs = form.querySelectorAll("input");
      const name = inputs[0].value.trim();
      const email = inputs[1].value.trim().toLowerCase();
      const password = inputs[2].value;
      const role = form.querySelector("select").value;

      if (!name || !email || !password) {
        alert("Please fill in all fields.");
        return;
      }

      const emailExists = users.some(function (user) {
        return user.email.toLowerCase() === email;
      });

      if (emailExists) {
        alert("This email already exists.");
        return;
      }

      users.push({
        name: name,
        email: email,
        role: role,
        status: "active",
        orders: "0",
        spent: "$0.00",
        joined: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        })
      });

      saveUsers();
      renderUsers();
      closeModal();

      alert("User added successfully!");

    });

    // Handle row buttons
    tbody.addEventListener("click", function (event) {

      const button = event.target.closest("button[data-action]");

      if (!button) return;

      const row = button.closest("tr");
      const emailElement = row.querySelector(".cell-user small");

      if (!emailElement) return;

      const email = emailElement.textContent.trim();

      const userIndex = users.findIndex(function (user) {
        return user.email === email;
      });

      if (userIndex === -1) return;

      const user = users[userIndex];
      const action = button.dataset.action;

      // Prevent changing the main admin account
      if (email === "admin@topupstore.com") return;

      // Change role
      if (action === "role") {

        const newRole =
          user.role === "customer" ? "admin" : "customer";

        const confirmed = confirm(
          "Change " + user.name + "'s role to " +
          newRole.toUpperCase() + "?"
        );

        if (confirmed) {
          user.role = newRole;
          saveUsers();
          renderUsers();
        }
      }

      // Delete user
      else if (action === "delete") {

        const confirmed = confirm(
          "Are you sure you want to delete " + user.name + "?"
        );

        if (confirmed) {
          users.splice(userIndex, 1);
          saveUsers();
          renderUsers();
        }
      }

    });

    // Search and role filter events
    searchInput.addEventListener("input", applyFilters);
    roleSelect.addEventListener("change", applyFilters);

    // Initial display
    renderUsers();

  });

})();
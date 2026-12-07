(function () {
  const baseTranslations = {
    en: {
      aboutUs: "About us",
      login: "Log in",
      allGames: "← All games",
      tokensTopup: "Tokens top-up",
      playerInfoTitle: "Player information",
      playerInfoDesc: "Enter your game details to verify your account.",
      gameId: "Game ID",
      enterGameId: "Enter your game ID",
      serverId: "Server ID",
      enterServerId: "Enter server ID",
      checkId: "Check ID",
      popularTitle: "Popular choices",
      popularDesc: "Most purchased by players this week.",
      allOptionsTitle: "All top-up options",
      allOptionsDesc: "Choose the amount you want to receive.",
      orderSummary: "Order summary",
      playerLabel: "Player",
      verifyPrompt: "Verify your player ID to see it here",
      packageLabel: "Package",
      noPackage: "No package selected yet",
      paymentMethod: "Payment method",
      totalLabel: "Total",
      submitOrder: "Submit Order",
      secureNote: "Payments are encrypted and processed securely.",
      tagline: "Play more. Pay less.",
      paymentPartners: "Payment partners",
      needHelp: "Need help?",
      popularTag: "POPULAR",
      tokens: "Tokens",
      bonus: "bonus",
      telegram: "Telegram",
      messenger: "Messenger",
      copyright: "© 2025 topupStore. All rights reserved.",
      aboutModalTitle: "Top-ups made simple.",
      aboutModalDesc:
        "topupStore helps Cambodian gamers buy diamonds and tokens quickly, safely, and at a fair price. We support local payments and are here when you need help.",
      closeBtn: "Close",
      loginTitle: "Welcome back",
      loginDesc:
        "Log in to view your orders. You can also continue without an account.",
      emailLabel: "Email address",
      emailPlaceholder: "name@example.com",
      passwordLabel: "Password",
      continueGuest: "Continue as guest",
    },
    km: {
      aboutUs: "អំពីយើង",
      login: "ចូលគណនី",
      allGames: "← ហ្គេមទាំងអស់",
      tokensTopup: "បញ្ចូល Tokens",
      playerInfoTitle: "ព័ត៌មានអ្នកលេង",
      playerInfoDesc: "បញ្ចូលព័ត៌មានហ្គេមរបស់អ្នកដើម្បីផ្ទៀងផ្ទាត់គណនី។",
      gameId: "លេខសម្គាល់ហ្គេម (Game ID)",
      enterGameId: "បញ្ចូល Game ID របស់អ្នក",
      serverId: "លេខសម្គាល់ម៉ាស៊ីនមេ (Server ID)",
      enterServerId: "បញ្ចូល Server ID",
      checkId: "ពិនិត្យ ID",
      popularTitle: "ជម្រើសពេញនិយម",
      popularDesc: "ត្រូវបានទិញច្រើនជាងគេដោយអ្នកលេងក្នុងសប្តាហ៍នេះ។",
      allOptionsTitle: "ជម្រើសបញ្ចូលទឹកប្រាក់ទាំងអស់",
      allOptionsDesc: "ជ្រើសរើសចំនួនដែលអ្នកចង់ទទួលបាន។",
      orderSummary: "សង្ខេបការបញ្ជាទិញ",
      playerLabel: "អ្នកលេង",
      verifyPrompt: "ផ្ទៀងផ្ទាត់ ID របស់អ្នកដើម្បីបង្ហាញនៅទីនេះ",
      packageLabel: "កញ្ចប់",
      noPackage: "មិនទាន់បានជ្រើសរើសកញ្ចប់នៅឡើយទេ",
      paymentMethod: "វិធីសាស្ត្រទូទាត់",
      totalLabel: "សរុប",
      submitOrder: "បញ្ជាទិញឥឡូវនេះ",
      secureNote: "ការទូទាត់ត្រូវបានការពារ និងដំណើរការដោយសុវត្ថិភាព។",
      tagline: "លេងកាន់តែច្រើន ចំណាយកាន់តែតិច។",
      paymentPartners: "ដៃគូទូទាត់ប្រាក់",
      needHelp: "ត្រូវការជំនួយ?",
      popularTag: "ពេញនិយម",
      tokens: "Tokens",
      bonus: "បន្ថែម",
      telegram: "តេឡេក្រាម",
      messenger: "មេសេនជឺ",
      copyright: "© 2025 topupStore. រក្សាសិទ្ធិគ្រប់យ៉ាង។",
      aboutModalTitle: "ការបញ្ចូលទឹកប្រាក់កាន់តែងាយស្រួល។",
      aboutModalDesc:
        "topupStore ជួយអ្នកលេងហ្គេមនៅកម្ពុជាទិញពេជ្រ និង Tokens បានយ៉ាងរហ័ស សុវត្ថិភាព និងតម្លៃសមរម្យ។ យើងគាំទ្រការទូទាត់ក្នុងស្រុក និងត្រៀមខ្លួនជួយអ្នកគ្រប់ពេល។",
      closeBtn: "បិទ",
      loginTitle: "សូមស្វាគមន៍ការត្រឡប់មកវិញ",
      loginDesc:
        "ចូលគណនីដើម្បីមើលការបញ្ជាទិញរបស់អ្នក។ អ្នកក៏អាចបន្តដោយមិនបាច់មានគណនីបានដែរ។",
      emailLabel: "អាសយដ្ឋានអ៊ីមែល",
      emailPlaceholder: "name@example.com",
      passwordLabel: "ពាក្យសម្ងាត់",
      continueGuest: "បន្តជាភ្ញៀវ",
    },
  };

  function initializePageUI(translations) {
    const languageButton = document.querySelector(".language-button");
    const themeButton = document.querySelector(".icon-button");
    const savedLanguage = localStorage.getItem("lang");
    let currentLanguage = savedLanguage === "km" ? "km" : "en";

    function setLanguage(language) {
      currentLanguage = language;
      localStorage.setItem("lang", language);
      document.documentElement.lang = language;

      if (languageButton) {
        languageButton.textContent = language === "en" ? "EN" : "ខ្មែរ";
      }

      const pageTranslations =
        translations?.[language] ||
        translations?.[language === "km" ? "km" : "en"] ||
        {};
      const dictionary = { ...baseTranslations[language], ...pageTranslations };
      document.querySelectorAll("[data-en][data-km]").forEach((element) => {
        element.textContent = element.dataset[language];
      });

      document.querySelectorAll("[data-i18n]").forEach((element) => {
        const translatedText = dictionary[element.dataset.i18n];
        if (translatedText !== undefined) {
          element.textContent = translatedText;
        }
      });

      document
        .querySelectorAll("[data-en-placeholder][data-km-placeholder]")
        .forEach((input) => {
          input.placeholder = input.dataset[`${language}Placeholder`];
        });

      document.querySelectorAll("[data-i18n-placeholder]").forEach((input) => {
        const translatedPlaceholder = dictionary[input.dataset.i18nPlaceholder];
        if (translatedPlaceholder !== undefined) {
          input.placeholder = translatedPlaceholder;
        }
      });
    }

    if (languageButton) {
      setLanguage(currentLanguage);
      languageButton.addEventListener("click", () => {
        setLanguage(currentLanguage === "en" ? "km" : "en");
      });
    }

    if (themeButton) {
      if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark");
      }

      themeButton.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        localStorage.setItem(
          "theme",
          document.body.classList.contains("dark") ? "dark" : "light",
        );
      });
    }

    const aboutModal = document.getElementById("aboutModal");
    const loginModal =
      document.getElementById("loginModal") ||
      document.getElementById("loginPopup");

    function openModal(modal) {
      if (!modal) return;
      modal.hidden = false;
      if (modal.id === "loginPopup") {
        modal.classList.add("show");
      }
    }

    function closeModal(modal) {
      if (!modal) return;
      modal.hidden = true;
      modal.classList.remove("show");
    }

    function setElementText(id, text) {
      const element = document.getElementById(id);
      if (element) element.textContent = text;
    }

    function updateOrdersVisibility(isLoggedIn) {
      const signedInOrders = document.getElementById("ordersSignedIn");
      const signedOutOrders = document.getElementById("ordersSignedOut");
      if (signedInOrders) signedInOrders.hidden = !isLoggedIn;
      if (signedOutOrders) signedOutOrders.hidden = isLoggedIn;
    }

    function updateUIForLoggedInUser(user) {
      const loginButton = document.getElementById("loginBtn");
      const profileMenu = document.getElementById("profileMenu");

      if (profileMenu) {
        if (loginButton) {
          loginButton.hidden = true;
          loginButton.style.display = "none";
        }
        profileMenu.style.display = "block";
      }

      setElementText("userNameDisplay", user.name);
      setElementText("userAvatar", user.name.charAt(0).toUpperCase());
      setElementText("name", user.name);
      setElementText("email", user.email);
      updateOrdersVisibility(true);
    }

    function updateUIForLoggedOutUser() {
      const loginButton = document.getElementById("loginBtn");
      const profileMenu = document.getElementById("profileMenu");
      const dropdownList = document.getElementById("dropdownList");
      const profileTrigger = profileMenu?.querySelector(".profile-trigger");

      if (profileMenu) {
        if (loginButton) {
          loginButton.hidden = false;
          loginButton.style.display = "";
        }
        profileMenu.style.display = "none";
      }
      dropdownList?.classList.remove("show");
      profileTrigger?.setAttribute("aria-expanded", "false");
      updateOrdersVisibility(false);
    }

    function restoreLoggedInUser() {
      const storedUser = localStorage.getItem("loggedInUser");
      if (!storedUser) {
        updateUIForLoggedOutUser();
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        if (
          !user ||
          typeof user.name !== "string" ||
          typeof user.email !== "string"
        ) {
          console.error("Stored logged-in user data is invalid.");
          updateUIForLoggedOutUser();
          return;
        }
        updateUIForLoggedInUser(user);
      } catch (error) {
        console.error("Unable to restore the logged-in user.", error);
        updateUIForLoggedOutUser();
      }
    }

    function handleLoginSubmit(event) {
      event.preventDefault();
      const email = document.getElementById("loginEmail").value;
      const name = email.split("@")[0];
      const user = {
        email,
        name,
      };
      localStorage.setItem("loggedInUser", JSON.stringify(user));
      closeModal(loginModal);
      updateUIForLoggedInUser(user);
    }

    document
      .getElementById("loginForm")
      ?.addEventListener("submit", handleLoginSubmit);

    const profileMenu = document.getElementById("profileMenu");
    const dropdownList = document.getElementById("dropdownList");
    if (profileMenu && dropdownList) {
      const profileTrigger = profileMenu.querySelector(".profile-trigger");
      profileTrigger?.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = dropdownList.classList.toggle("show");
        profileTrigger.setAttribute("aria-expanded", String(isOpen));
      });

      document.addEventListener("click", (event) => {
        if (!profileMenu.contains(event.target)) {
          dropdownList.classList.remove("show");
          profileTrigger?.setAttribute("aria-expanded", "false");
        }
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          dropdownList.classList.remove("show");
          profileTrigger?.setAttribute("aria-expanded", "false");
        }
      });
    }

    restoreLoggedInUser();

    document
      .getElementById("logoutButton")
      ?.addEventListener("click", (event) => {
        event.stopPropagation();
        localStorage.removeItem("loggedInUser");
        updateUIForLoggedOutUser();
      });

    const aboutLink = document.querySelector('.text-link[href="#about"]');
    aboutLink?.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(aboutModal);
    });

    document
      .getElementById("closeModalIcon")
      ?.addEventListener("click", () => closeModal(aboutModal));
    document
      .getElementById("closeModalBtn")
      ?.addEventListener("click", () => closeModal(aboutModal));
    aboutModal?.addEventListener("click", (event) => {
      if (event.target === aboutModal) closeModal(aboutModal);
    });

    const loginButton =
      document.getElementById("loginBtn") ||
      document.querySelector(".login-button");
    loginButton?.addEventListener("click", (event) => {
      event.preventDefault();
      openModal(loginModal);
    });
    document
      .getElementById("ordersLoginButton")
      ?.addEventListener("click", () => {
        openModal(loginModal);
      });

    ["closeLoginIcon", "closeButton"].forEach((id) => {
      document
        .getElementById(id)
        ?.addEventListener("click", () => closeModal(loginModal));
    });
    ["continueGuestBtn", "guestButton"].forEach((id) => {
      document
        .getElementById(id)
        ?.addEventListener("click", () => closeModal(loginModal));
    });
    loginModal?.addEventListener("click", (event) => {
      if (event.target === loginModal) closeModal(loginModal);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal(aboutModal);
        closeModal(loginModal);
      }
    });

    const passwordInput = document.getElementById("loginPassword");
    const passwordToggle = document.getElementById("togglePassword");
    const visibilityOff = document.getElementById("visibilityOff");
    const visibilityOn = document.getElementById("visibilityOn");

    passwordToggle?.addEventListener("click", () => {
      const isPasswordHidden = passwordInput.type === "password";
      passwordInput.type = isPasswordHidden ? "text" : "password";
      visibilityOff.hidden = !isPasswordHidden;
      visibilityOn.hidden = isPasswordHidden;
      passwordToggle.setAttribute(
        "aria-label",
        isPasswordHidden ? "Hide password" : "Show password",
      );
    });

    const revealElements = document.querySelectorAll(
      ".product-banner, .panel, .summary-panel, .site-footer, " +
        ".hero-copy, .hero-visual, .trust-row, .section-heading, .game-card",
    );
    revealElements.forEach((element) => element.classList.add("reveal"));

    const scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("active", entry.isIntersecting);
        });
      },
      { threshold: 0.12 },
    );

    revealElements.forEach((element) => scrollObserver.observe(element));

    initializeTopupPage();
  }

  function initializeTopupPage() {
    const playerForm = document.querySelector(".player-form");
    if (!playerForm) return;

    const userIdInput = document.getElementById("user-id-input");
    const serverIdInput = document.getElementById("server-id-input");
    const formDescription = playerForm.querySelector("p");
    const summaryPlayerInput = document.querySelector(
      "#player-id-server span:last-child",
    );
    const packageInputs = document.querySelectorAll(".package-card input");
    const summaryPackageSelect = document.querySelector(
      "#package-selected span:last-child",
    );
    const totalElement = document.querySelector(
      "#order-total, .summary-total strong:last-child",
    );
    const submitOrder = document.querySelector(".payment-button");
    const orderModal = document.getElementById("orderModal");
    let validPlayerInfo = false;
    let packageSelected = false;
    let currentTotal = "";

    playerForm.addEventListener("submit", (event) => event.preventDefault());

    [userIdInput, serverIdInput].filter(Boolean).forEach((input) => {
      input.addEventListener("input", () => {
        input.value = input.value.replace(/[^0-9]/g, "");
      });
    });

    function updateSubmitState() {
      if (submitOrder) {
        submitOrder.disabled = !(validPlayerInfo && packageSelected);
      }
    }

    packageInputs.forEach((input) => {
      input.addEventListener("click", () => {
        packageInputs.forEach((candidate) => {
          candidate.checked = candidate.value === input.value;
        });

        const card = input.closest(".package-card");
        const amount = card
          .querySelector(".package-info strong")
          ?.textContent.trim();
        const currency = card
          .querySelector(".package-info > span")
          ?.textContent.trim();
        const price = card
          .querySelector(".package-info")
          ?.parentElement.querySelector("b")
          ?.textContent.trim();
        if (amount && currency && summaryPackageSelect) {
          summaryPackageSelect.textContent = `${amount} ${currency}`;
        }
        if (price && totalElement) {
          currentTotal = price;
          totalElement.textContent = price;
        }

        packageSelected = true;
        updateSubmitState();
      });
    });

    function submitId() {
      const playerFields = [userIdInput, serverIdInput].filter(Boolean);
      if (playerFields.some((input) => input.value.trim() === "")) {
        formDescription.textContent = "Please enter valid player information.";
        formDescription.style.color = "red";
        formDescription.style.fontSize = "10px";
        validPlayerInfo = false;
        updateSubmitState();
        return;
      }

      formDescription.textContent = "✔ Player verified: Player_fadf";
      formDescription.style.color = "green";
      formDescription.style.fontSize = "12px";
      summaryPlayerInput.textContent =
        playerFields.map((input) => input.value.trim()).join("(") +
        (playerFields.length > 1 ? ")" : "");
      validPlayerInfo = true;
      updateSubmitState();
    }

    window.submitId = submitId;
    updateSubmitState();

    function closeOrderModal() {
      orderModal.hidden = true;
    }

    function openOrderModal(event) {
      event.preventDefault();
      if (!validPlayerInfo || !packageSelected) return;

      const selectedInput = document.querySelector(
        ".package-card input:checked",
      );
      const selectedCard = selectedInput.closest(".package-card");
      const paymentInput = document.querySelector(
        'input[name="payment"]:checked',
      );
      const payment =
        paymentInput
          ?.closest(".payment-option")
          ?.querySelector("b")
          ?.textContent.trim() || "";
      const receiptPlayer = document.getElementById("rcPlayer");
      const receiptPackage = document.getElementById("rcPackage");

      document.getElementById("rcOrderId").textContent =
        `#${Math.floor(100000 + Math.random() * 900000)}`;
      receiptPlayer.textContent =
        [userIdInput, serverIdInput]
          .filter(Boolean)
          .map((input) => input.value.trim())
          .join("(") + (serverIdInput ? ")" : "");

      if (document.getElementById("order-total")) {
        const amount = selectedCard
          .querySelector(".package-info strong")
          .textContent.trim();
        const bonus = selectedCard
          .querySelector(".package-info small")
          ?.textContent.replace(/\s+/g, " ")
          .trim();
        receiptPackage.textContent =
          `${amount} UC` + (bonus ? ` (${bonus})` : "");
      } else {
        receiptPackage.textContent = summaryPackageSelect.textContent;
      }

      document.getElementById("rcPayment").textContent = payment;
      document.getElementById("rcTotal").textContent = currentTotal;
      orderModal.hidden = false;
    }

    submitOrder?.addEventListener("click", openOrderModal);
    document
      .getElementById("closeOrderIcon")
      ?.addEventListener("click", closeOrderModal);
    document
      .getElementById("closeOrderBtn")
      ?.addEventListener("click", closeOrderModal);
    orderModal?.addEventListener("click", (event) => {
      if (event.target === orderModal) closeOrderModal();
    });
  }

  window.initializePageUI = initializePageUI;
})();


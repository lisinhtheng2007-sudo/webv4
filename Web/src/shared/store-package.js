(function () {
  // These are the names the admin pages use to save data in the browser.
  // They must be exactly the same as in the admin files.
  var PACKAGES_KEY = "topupStore_admin_packages";
  var GAMES_KEY = "topupStore_admin_games";

  function toNumber(value) {
    var text = String(value);
    text = text.replace(/,/g, ""); // remove all commas
    var number = parseFloat(text); // change the text into a number

    if (isNaN(number)) {
      // isNaN means "is not a number"
      return 0;
    }
    return number;
  }

  var labelElement = document.querySelector(".banner-copy span");

  if (labelElement === null) {
    return; // no label found, so stop. The page stays as it is.
  }

  var gameCode = labelElement.textContent.trim().toLowerCase();

  var savedPackages = null;

  try {
    var packagesText = localStorage.getItem(PACKAGES_KEY);
    savedPackages = JSON.parse(packagesText);
  } catch (error) {
    savedPackages = null;
  }

  // If the admin never clicked "Save prices", there is nothing saved.
  // So we stop here and the page keeps its original packages.
  if (savedPackages === null) {
    return;
  }
  if (typeof savedPackages !== "object") {
    return;
  }

  var gameId = gameCode; // start with the simple name, like "mlbb"
  var savedGames = null;

  try {
    var gamesText = localStorage.getItem(GAMES_KEY);
    savedGames = JSON.parse(gamesText);
  } catch (error) {
    savedGames = null;
  }

  if (Array.isArray(savedGames)) {
    // Check the games one by one
    for (var g = 0; g < savedGames.length; g++) {
      var oneGame = savedGames[g];
      var shortName = String(oneGame.short).trim().toLowerCase();

      if (shortName === gameCode) {
        gameId = oneGame.id; // found it, use the admin's id
      }
    }
  }

  var rows = null;

  if (Array.isArray(savedPackages[gameId])) {
    rows = savedPackages[gameId];
  } else if (Array.isArray(savedPackages[gameCode])) {
    rows = savedPackages[gameCode];
  }

  if (rows === null) {
    return; // nothing saved for this game, so stop
  }

  var popularGrid = document.querySelector(".popular-grid");
  var allGrid = document.querySelector(".package-grid:not(.popular-grid)");

  if (popularGrid === null || allGrid === null) {
    return;
  }

  var firstCard = allGrid.querySelector(".package-card");

  if (firstCard === null) {
    return;
  }

  // the icon (the diamond sign, or the UC picture)
  var iconHtml = firstCard.querySelector(".token-icon").outerHTML;

  // inside ".package-info" the first item is the amount,
  // and the second item (number 1) is the currency name
  var infoBox = firstCard.querySelector(".package-info");
  var currencyHtml = infoBox.children[1].outerHTML;

  // On the MLBB page, the "All top-up options" cards also show a POPULAR tag.
  // We check if this page does that, so we keep the same look.
  var showTagInAllGrid = false;

  if (allGrid.querySelector(".popular-tag") !== null) {
    showTagInAllGrid = true;
  }

  function buildCard(row, radioName, showTag) {
    var amount = toNumber(row.amount);
    var bonus = toNumber(row.bonus);
    var price = toNumber(row.price);

    // We join the card together piece by piece
    var card = "";

    card = card + '<label class="package-card">';
    card =
      card +
      '<input type="radio" name="' +
      radioName +
      '" value="' +
      amount +
      '" />';

    if (showTag === true) {
      card =
        card +
        '<span class="popular-tag" data-i18n="popularTag">POPULAR</span>';
    }

    card = card + iconHtml;

    card = card + '<span class="package-info">';

    // toLocaleString("en-US") adds commas, so 1050 becomes 1,050
    card = card + "<strong>" + amount.toLocaleString("en-US") + "</strong>";
    card = card + currencyHtml;

    // only show the bonus line if the bonus is more than 0
    if (bonus > 0) {
      card = card + "<small>+ " + bonus.toLocaleString("en-US");
      card = card + ' <span data-i18n="bonus">bonus</span></small>';
    }

    card = card + "</span>";

    // toFixed(2) keeps 2 numbers after the dot, so 5.5 becomes 5.50
    card = card + "<b>$" + price.toFixed(2) + "</b>";
    card = card + "<i></i>";
    card = card + "</label>";

    return card;
  }

  var popularCards = ""; // all cards for "Popular choices"
  var allCards = ""; // all cards for "All top-up options"

  // This loop runs once for each saved package
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];

    // Skip this package if "On sale" is switched off
    if (row.sale === false) {
      continue; // "continue" means: go to the next package
    }

    // Skip this package if the amount or the price is 0 or empty
    if (toNumber(row.amount) <= 0) {
      continue;
    }
    if (toNumber(row.price) <= 0) {
      continue;
    }

    // If the package is Popular, add a card to "Popular choices"
    if (row.popular === true) {
      popularCards = popularCards + buildCard(row, "package-popular", true);
    }

    // Decide if the card in "All top-up options" needs the POPULAR tag
    var tagForAllGrid = false;
    if (showTagInAllGrid === true) {
      if (row.popular === true) {
        tagForAllGrid = true;
      }
    }

    // Every package that is on sale goes in "All top-up options"
    allCards = allCards + buildCard(row, "package", tagForAllGrid);
  }

  popularGrid.innerHTML = popularCards;
  allGrid.innerHTML = allCards;
})();

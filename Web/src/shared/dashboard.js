(function () {
  const rangeButtons = document.querySelectorAll(".segmented [data-range]");
  const rangeContent = document.querySelectorAll("[data-last-7days][data-last-30days]");
  const rangeWidths = document.querySelectorAll("[data-last-7days-width][data-last-30days-width]");

  function updateRange(button){
    const range = button.dataset.range;
    const rangeKey = `last-${range}`;
    rangeButtons.forEach(rangeButton => {
      const isActive = rangeButton === button;
      rangeButton.classList.toggle("active", isActive);
    })

    const currentLanguage = document.documentElement.lang;
    rangeContent.forEach(element => {
      const content = ((currentLanguage === "km" && element.getAttribute(`data-${rangeKey}-km`))
                        || element.getAttribute(`data-${rangeKey}`))
      element.textContent = content;
    });

    rangeWidths.forEach(element => {
      element.style.width = element.getAttribute(`data-${rangeKey}-width`);
    });
  }

  rangeButtons.forEach(button => {
    button.addEventListener("click", () => updateRange(button));
  });

  const languageButton = document.querySelector(".language-button");
  if(languageButton){
    languageButton.addEventListener("click", () => {
      const activeButton = document.querySelector(".segmented [data-range].active");
      if(activeButton){
        updateRange(activeButton);
      }
    });
  }

  const activeButton = document.querySelector(".segmented [data-range].active");
  if (activeButton) updateRange(activeButton);
})();
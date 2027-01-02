/*
  settings.js provides reload, background selection, and settings option
  behavior for the settings page.
*/

// reload button -------------------------------------------------------------------------------|
document.getElementById("reloadButton").addEventListener("click", function() {
  location.reload();
});

// Background selection carousel ---------------------------------------------------------------|
const backgroundPreferenceKey = "editorBackground";
const defaultBackgroundFilename = "b&w_bg_3.jpg";
const backgroundOptionButton = document.getElementById("change-background-option");
const backgroundCarousel = document.getElementById("background-carousel");
const backgroundCarouselTrack = document.getElementById("background-carousel-track");
const backgroundCarouselStatus = document.getElementById("background-carousel-status");
const backgroundChoiceButtons = [];

function isSupportedBackground(filename) {
  return typeof filename === "string" &&
    filename.length > 0 &&
    filename.indexOf("/") === -1 &&
    filename.indexOf("\\") === -1 &&
    /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(filename);
}

function getSelectedBackground(backgroundFilenames) {
  let savedFilename = null;
  try {
    savedFilename = localStorage.getItem(backgroundPreferenceKey);
  } catch (error) {
    console.error("Could not read the saved background preference.", error);
  }

  if (backgroundFilenames.includes(savedFilename)) {
    return savedFilename;
  }

  return backgroundFilenames.includes(defaultBackgroundFilename)
    ? defaultBackgroundFilename
    : backgroundFilenames[0];
}

document.querySelectorAll(".settings-option").forEach(function(button) {
  button.addEventListener("click", function() {
    const isExpanded = button.classList.toggle("is-expanded");
    if (button === backgroundOptionButton) {
      button.setAttribute("aria-expanded", String(isExpanded));
      backgroundCarousel.hidden = !isExpanded;
    }
  });
});

fetch("../resources/images/bgs/backgrounds.json")
  .then(function(response) {
    if (!response.ok) {
      throw new Error("Background index request failed with status " + response.status);
    }
    return response.json();
  })
  .then(function(backgroundFilenames) {
    if (!Array.isArray(backgroundFilenames) ||
        backgroundFilenames.length === 0 ||
        backgroundFilenames.some(function(filename) {
          return !isSupportedBackground(filename);
        })) {
      throw new Error("Background index contains no supported image filenames.");
    }

    const selectedBackground = getSelectedBackground(backgroundFilenames);
    backgroundFilenames.forEach(function(filename) {
      const choice = document.createElement("button");
      choice.type = "button";
      choice.className = "background-choice";
      choice.setAttribute("aria-label", "Use " + filename + " as the editor background");
      choice.setAttribute("aria-pressed", String(filename === selectedBackground));

      const image = document.createElement("img");
      image.src = "../resources/images/bgs/" + encodeURIComponent(filename);
      image.alt = "";

      choice.appendChild(image);
      choice.addEventListener("click", function() {
        try {
          localStorage.setItem(backgroundPreferenceKey, filename);
        } catch (error) {
          backgroundCarouselStatus.textContent = "Could not save the background choice.";
          console.error("Could not save the background preference.", error);
          return;
        }

        backgroundChoiceButtons.forEach(function(backgroundChoice) {
          backgroundChoice.setAttribute(
            "aria-pressed",
            String(backgroundChoice === choice)
          );
        });
        backgroundCarouselStatus.textContent = "";
      });

      backgroundChoiceButtons.push(choice);
      backgroundCarouselTrack.appendChild(choice);
    });

    backgroundCarouselStatus.textContent = "";
  })
  .catch(function(error) {
    backgroundCarouselStatus.textContent = "Could not load background images.";
    console.error("Failed to load background images.", error);
  });
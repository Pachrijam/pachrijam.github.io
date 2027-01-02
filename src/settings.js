/*
  settings.js provides functionality to the settings page which includes
  loading the page, toggling between code themes in highlight.js,
  changing background images, resizing/collapsing draggable divs, and more
*/

// reload button -------------------------------------------------------------------------------|
document.getElementById("reloadButton").addEventListener("click", function() {
  location.reload();
});

// settings option arrows ----------------------------------------------------------------------|
document.querySelectorAll(".settings-option").forEach(function(button) {
  button.addEventListener("click", function() {
    button.classList.toggle("is-expanded");
  });
});
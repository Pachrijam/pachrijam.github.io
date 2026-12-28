/*
  settings.js provides functionality to the settings page which includes
  loading the page, toggling between code themes in highlight.js,
  changing background images, resizing/collapsing draggable divs, and more
*/

// reload button -------------------------------------------------------------------------------|
document.getElementById("reloadButton").addEventListener("click", function() {
  location.reload();
});
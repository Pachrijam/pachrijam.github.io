/*
  index.js provides functionality to the left container of the homepage,
  loading of the page, as well as the main display of the homepage. 
  This includes the reload button, menu toggling in the explorer tab, 
  resizing/collapse divs through dragging, and displaying code to the
  main content area dynamically.
*/ 

// reload button -------------------------------------------------------------------------------|
document.getElementById("reloadButton").addEventListener("click", function() {
  location.reload();
});

// Explorer file toggling, folder toggling, and subfolder toggling -----------------------------|
const menuToggle = document.getElementById("menu-toggle");
const subMenuToggle = document.getElementById("sub-menu-toggle");
const menuFiles = document.getElementById("menu-files");
const subMenuFiles = document.getElementById("sub-menu-files");

// main folder toggle --------------------------------------------------------------------------|
menuToggle.addEventListener("click", function() {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuFiles.inert = isExpanded;
});

// sub-folder toggle ---------------------------------------------------------------------------|
subMenuToggle.addEventListener("click", function() {
  const isExpanded = subMenuToggle.getAttribute("aria-expanded") === "true";
  subMenuToggle.setAttribute("aria-expanded", String(!isExpanded));
  subMenuFiles.inert = isExpanded;
});

// click handler for code display --------------------------------------------------------------|
const fileContent = document.getElementById("fileContent");
const markdownRunButton = document.getElementById("markdownRunButton");
const markdownRunLabel = document.getElementById("markdownRunLabel");
const markdownPreview = document.getElementById("markdownPreview");
const codePre = document.getElementById("codePre");
let currentMarkdown = "";
let isMarkdownPreview = false;

function showMarkdownPreview() {
  if (!currentMarkdown) {
    return;
  }

  const renderedHtml = window.marked
    ? window.marked.parse(currentMarkdown)
    : currentMarkdown.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  markdownPreview.innerHTML = window.DOMPurify
    ? window.DOMPurify.sanitize(renderedHtml)
    : renderedHtml;

  markdownPreview.querySelectorAll("pre code").forEach((block) => {
    block.removeAttribute("data-highlighted");
    hljs.highlightElement(block);
  });

  codePre.hidden = true;
  fileContent.hidden = true;
  markdownPreview.hidden = false;
  markdownRunButton.hidden = true;
  isMarkdownPreview = true;
}

function showMarkdownCode() {
  markdownPreview.hidden = true;
  codePre.hidden = false;
  fileContent.hidden = false;
  markdownRunLabel.textContent = "Run";
  isMarkdownPreview = false;
}

markdownRunButton.addEventListener("click", () => {
  showMarkdownPreview();
});

document.querySelectorAll(".file-item").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      const response = await fetch(button.dataset.file);
      if (!response.ok) {
        throw new Error(`Failed to load ${button.dataset.file}`);
      }

      // code styling

      currentMarkdown = await response.text();
      fileContent.textContent = currentMarkdown;
      const extension = button.dataset.file.split(".").pop().toLowerCase();
      const languages = {
        cpp: "cpp",
        py: "python",
        js: "javascript",
        json: "json",
        xml: "xml",
        php: "php",
        md: "markdown"
      };

      isMarkdownPreview = false;
      markdownPreview.hidden = true;
      codePre.hidden = false;
      fileContent.hidden = false;
      markdownRunButton.hidden = extension !== "md";
      markdownRunLabel.textContent = "Run";

      fileContent.removeAttribute("data-highlighted");
      fileContent.className = `language-${languages[extension] || "plaintext"}`;

      if (languages[extension]) {
        hljs.highlightElement(fileContent);
      }
    } catch (error) {
      console.error(error);
      fileContent.textContent = "Could not load file. Check the path.";
    }
  });
});

// .explorer horizontal div resizing -------------------------------------------------------------|
const explorer = document.querySelector(".explorer");
const explorerHandle = document.querySelector(".explorer-resize-handle");
let explorerStartX;
let explorerStartWidth;
let explorerStartedCollapsed;

explorerHandle.addEventListener('pointerdown', (event) => {
  explorerStartX = event.clientX;
  explorerStartedCollapsed = explorer.classList.contains("is-collapsed");

  const style = getComputedStyle(explorer);
  const extraWidth = 
    parseFloat(style.paddingLeft) +
    parseFloat(style.paddingRight) +
    parseFloat(style.borderLeftWidth) +
    parseFloat(style.borderRightWidth);

  explorerStartWidth = explorerStartedCollapsed ? 80 : explorer.getBoundingClientRect().width - extraWidth;
  explorerHandle.setPointerCapture(event.pointerId);
});

explorerHandle.addEventListener("pointermove", (event) => {
  if(!explorerHandle.hasPointerCapture(event.pointerId)) return;
  const widthChange = event.clientX - explorerStartX;
  const newWidth = explorerStartWidth + widthChange;

  if(explorerStartedCollapsed && widthChange <= 0) return;
  if(!explorerStartedCollapsed && newWidth <= 80) {
    explorer.classList.add("is-collapsed");
    explorer.style.removeProperty("width");
    return;
  }

  explorer.classList.remove("is-collapsed");
  explorer.style.width = `${newWidth}px`;
});

// .featured horizontal div resizing -------------------------------------------------------------|
const featured = document.querySelector(".featured");
const featuredHandle = document.querySelector(".featured-resize-handle");
let featuredStartX;
let featuredStartWidth;

featuredHandle.addEventListener('pointerdown', (event) => {
  featuredStartX = event.clientX;
  featuredStartWidth = featured.getBoundingClientRect().width;
  featuredHandle.setPointerCapture(event.pointerId);
});

featuredHandle.addEventListener("pointermove", (event) => {
  if(!featuredHandle.hasPointerCapture(event.pointerId)) return;
  const newWidth = featuredStartWidth - (event.clientX - featuredStartX);
  featured.style.width = `${Math.max(120, newWidth)}px`;
});

// .terminal vertical div resizing ---------------------------------------------------------------|
const terminal = document.querySelector(".terminal");
const terminalHandle = document.querySelector(".terminal-resize-handle");
let terminalStartY;
let terminalStartHeight;
let terminalStartedCollapsed;

terminalHandle.addEventListener('pointerdown', (event) => {
  terminalStartY = event.clientY;
  terminalStartedCollapsed = terminal.classList.contains("is-collapsed");
  terminalStartHeight = terminalStartedCollapsed ? 80 : terminal.getBoundingClientRect().height;
  terminalHandle.setPointerCapture(event.pointerId);
});

terminalHandle.addEventListener("pointermove", (event) => {
  if(!terminalHandle.hasPointerCapture(event.pointerId)) return;
  const heightChange = terminalStartY - event.clientY;
  const newHeight = terminalStartHeight + heightChange;

  if(terminalStartedCollapsed && heightChange <= 0) return;
  if(!terminalStartedCollapsed && newHeight <= 80) {
    terminal.classList.add("is-collapsed");
    terminal.style.removeProperty("height");
    return;
  }

  terminal.classList.remove("is-collapsed");
  terminal.style.height = `${newHeight}px`;
});

// open about.md automatically upon page load ----------------------------------------------------|
document
  .querySelector('.file-item[data-file="./src/explorer-code-files/about.md"]')
  .click();

/*
  index.js provides functionality to the left container of the homepage,
  loading of the page, as well as the main display of the homepage. 
  This includes the reload button, menu toggling in the explorer tab, 
  resizing/collapse divs through dragging, and displaying code to the
  main content area dynamically, plus applying the selected editor
  background.
*/ 

// reload button -------------------------------------------------------------------------------|
document.getElementById("reloadButton").addEventListener("click", function() {
  location.reload();
});

// Editor panel background preference ----------------------------------------------------------|
const editorPanel = document.getElementById("editor-panel");
const editorBackgroundPreferenceKey = "editorBackground";
const defaultEditorBackgroundFilename = "b&w_bg_3.jpg";

function isSupportedEditorBackground(filename) {
  return typeof filename === "string" &&
    filename.length > 0 &&
    filename.indexOf("/") === -1 &&
    filename.indexOf("\\") === -1 &&
    /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(filename);
}

fetch("./resources/images/bgs/backgrounds.json")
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
          return !isSupportedEditorBackground(filename);
        })) {
      throw new Error("Background index contains no supported image filenames.");
    }

    const savedFilename = localStorage.getItem(editorBackgroundPreferenceKey);
    const selectedFilename = backgroundFilenames.includes(savedFilename)
      ? savedFilename
      : backgroundFilenames.includes(defaultEditorBackgroundFilename)
        ? defaultEditorBackgroundFilename
        : backgroundFilenames[0];
    editorPanel.style.setProperty(
      "--editor-panel-background",
      'url("../images/bgs/' + encodeURIComponent(selectedFilename) + '")'
    );
  })
  .catch(function(error) {
    console.error("Failed to apply the saved editor background.", error);
  });

// Social link overflow cue ----------------------------------------------------------------------|
const sidebar = document.querySelector(".sidebar");
const sidebarScrollArea = document.querySelector(".sidebar-scroll-area");

function updateSidebarScrollCue() {
  const maximumScroll = Math.max(0, sidebarScrollArea.scrollWidth - sidebarScrollArea.clientWidth);
  sidebar.classList.toggle("has-overflow", maximumScroll > 1);
  sidebar.classList.toggle("is-at-start", sidebarScrollArea.scrollLeft <= 1);
  sidebar.classList.toggle("is-at-end", maximumScroll - sidebarScrollArea.scrollLeft <= 1);
}

sidebarScrollArea.addEventListener("scroll", updateSidebarScrollCue, { passive: true });
window.addEventListener("resize", updateSidebarScrollCue);
updateSidebarScrollCue();

// Workspace panel tabs -------------------------------------------------------------------------|
const workspaceTabs = Array.from(document.querySelectorAll(".workspace-tab"));

function activateWorkspaceTab(selectedTab, moveFocus = false) {
  workspaceTabs.forEach((tab) => {
    const isSelected = tab === selectedTab;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1;
    panel.classList.toggle("is-active", isSelected);
  });

  if (moveFocus) {
    selectedTab.focus();
  }
}

function activateEditorOnMobile(moveFocus) {
  if (window.matchMedia("(max-width: 760px)").matches) {
    activateWorkspaceTab(document.getElementById("editor-tab"), moveFocus);
  }
}

workspaceTabs.forEach((tab) => {
  tab.addEventListener("click", () => activateWorkspaceTab(tab));
});

document.querySelector(".workspace-tabs").addEventListener("keydown", (event) => {
  const currentIndex = workspaceTabs.indexOf(event.target);
  let nextIndex;

  if (event.key === "ArrowRight") {
    nextIndex = (currentIndex + 1) % workspaceTabs.length;
  } else if (event.key === "ArrowLeft") {
    nextIndex = (currentIndex - 1 + workspaceTabs.length) % workspaceTabs.length;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = workspaceTabs.length - 1;
  } else {
    return;
  }

  event.preventDefault();
  activateWorkspaceTab(workspaceTabs[nextIndex], true);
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

// main display preview state ------------------------------------------------------------------|
const fileContent = document.getElementById("fileContent");
const markdownRunButton = document.getElementById("markdownRunButton");
const markdownRunLabel = document.getElementById("markdownRunLabel");
const markdownPreview = document.getElementById("markdownPreview");
const codePre = document.getElementById("codePre");
let currentMarkdown = "";
let currentPreviewMarkdown = "";
let currentFilePath = "";
let isMarkdownPreview = false;

// preview output file mapping ---------------------------------------------------------------|
const previewOutputFiles = {
  "./src/explorer-code-files/extra-code-files/hobbies.json":
    "./src/explorer-output-files/extra-output-files/hobbies.md",
  "./src/explorer-code-files/extra-code-files/weather.js":
    "./src/explorer-output-files/extra-output-files/weather.html",
  "./src/explorer-code-files/contact.py":
    "./src/explorer-output-files/contact.html",
  "./src/explorer-code-files/projects.php":
    "./src/explorer-output-files/projects.md"
};

// load source or generated preview content -----------------------------------------------------|
async function loadPreviewMarkdown(filePath, sourceText) {
  if (filePath.endsWith(".md")) {
    return sourceText;
  }

  const outputPath = previewOutputFiles[filePath];
  if (!outputPath) {
    return "";
  }

  const response = await fetch(outputPath);
  if (!response.ok) {
    throw new Error(`Failed to load ${outputPath}`);
  }
  if (outputPath.endsWith(".html")) {
    await response.text();
    return outputPath;
  }
  return response.text();
}

// display resume.pdf to the main container ----------------------------------------------------|
async function renderResumePdf() {
  const pages = markdownPreview.querySelector(".resume-pages");
  if (!pages) {
    return;
  }

  try {
    const pdfjs = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc =
      "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs";

    const pdf = await pdfjs.getDocument("./src/explorer-output-files/resume.pdf").promise;
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      pages.appendChild(canvas);

      await page.render({
        canvasContext: context,
        viewport
      }).promise;
    }
  } catch (error) {
    console.error(error);
    pages.textContent = "Could not load resume PDF.";
  }
}

// display markdown to the main container ------------------------------------------------------|
function showMarkdownPreview() {
  markdownPreview.style.removeProperty("height");
  markdownPreview.style.removeProperty("overflow");
  if (currentFilePath === "./src/explorer-code-files/resume.cpp") {
    markdownPreview.classList.add("resume-preview");
    markdownPreview.innerHTML =
      '<div class="resume-pages" aria-label="Resume PDF"></div>';
    renderResumePdf();
  } else {
    markdownPreview.classList.remove("resume-preview");
    const outputPath = previewOutputFiles[currentFilePath];
    if (outputPath && outputPath.endsWith(".html")) {
      const previewTitle = outputPath.includes("weather.html")
        ? "Weather preview"
        : "Contact preview";
      markdownPreview.innerHTML =
        `<iframe class="output-preview-frame" title="${previewTitle}" src="${outputPath}"></iframe>`;
      const outputFrame = markdownPreview.querySelector(".output-preview-frame");
      const resizeOutputFrame = () => {
        try {
          const outputDocument = outputFrame.contentDocument;
          if (!outputDocument) {
            return;
          }
          const contentHeight = Math.max(
            outputDocument.documentElement.scrollHeight,
            outputDocument.body ? outputDocument.body.scrollHeight : 0
          );
          outputFrame.style.height = `${Math.max(contentHeight, 560)}px`;
        } catch (error) {
          console.error(error);
        }
      };
      outputFrame.addEventListener("load", () => {
        resizeOutputFrame();
        try {
          const outputDocument = outputFrame.contentDocument;
          if (!outputDocument) {
            return;
          }
          const observer = new MutationObserver(resizeOutputFrame);
          observer.observe(outputDocument.documentElement, {
            childList: true,
            subtree: true,
            attributes: true
          });
        } catch (error) {
          console.error(error);
        }
      });
      window.addEventListener("resize", resizeOutputFrame);
      codePre.hidden = true;
      fileContent.hidden = true;
      markdownPreview.hidden = false;
      markdownRunButton.hidden = true;
      isMarkdownPreview = true;
      return;
    }
    if (!currentPreviewMarkdown) {
      return;
    }

    const renderedHtml = window.marked
      ? window.marked.parse(currentPreviewMarkdown)
      : currentPreviewMarkdown.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    markdownPreview.innerHTML = window.DOMPurify
      ? window.DOMPurify.sanitize(renderedHtml)
      : renderedHtml;

    markdownPreview.querySelectorAll("pre code").forEach((block) => {
      block.removeAttribute("data-highlighted");
      hljs.highlightElement(block);
    });
  }

  codePre.hidden = true;
  fileContent.hidden = true;
  markdownPreview.hidden = false;
  markdownRunButton.hidden = true;
  isMarkdownPreview = true;
}

// return to source code view ------------------------------------------------------------------|
function showMarkdownCode() {
  markdownPreview.hidden = true;
  markdownPreview.classList.remove("resume-preview");
  markdownPreview.style.removeProperty("height");
  markdownPreview.style.removeProperty("overflow");
  codePre.hidden = false;
  fileContent.hidden = false;
  markdownRunLabel.textContent = "Run";
  isMarkdownPreview = false;
}

// Run button click handler --------------------------------------------------------------------|
markdownRunButton.addEventListener("click", () => {
  showMarkdownPreview();
});

// explorer file click handler -----------------------------------------------------------------|
document.querySelectorAll(".file-item").forEach((button) => {
  button.addEventListener("click", async (event) => {
    const moveFocus = event.isTrusted;

    try {
      const response = await fetch(button.dataset.file);
      if (!response.ok) {
        throw new Error(`Failed to load ${button.dataset.file}`);
      }

      currentFilePath = button.dataset.file;
      currentMarkdown = await response.text();
      fileContent.textContent = currentMarkdown;
      const extension = button.dataset.file.split(".").pop().toLowerCase();
      currentPreviewMarkdown = await loadPreviewMarkdown(button.dataset.file, currentMarkdown);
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
      markdownPreview.classList.remove("resume-preview");
      markdownPreview.style.removeProperty("height");
      markdownPreview.style.removeProperty("overflow");
      codePre.hidden = false;
      fileContent.hidden = false;
      markdownRunButton.hidden =
        extension !== "md" && currentFilePath !== "./src/explorer-code-files/resume.cpp" && !previewOutputFiles[currentFilePath];
      markdownRunLabel.textContent = "Run";

      // code styling
      fileContent.removeAttribute("data-highlighted");
      fileContent.className = `language-${languages[extension] || "plaintext"}`;

      if (languages[extension]) {
        hljs.highlightElement(fileContent);
      }
      activateEditorOnMobile(moveFocus);
    } catch (error) {
      console.error(error);
      // file load error
      fileContent.textContent = "Could not load file. Check the path.";
      activateEditorOnMobile(moveFocus);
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

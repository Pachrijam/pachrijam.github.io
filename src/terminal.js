/*
  terminal.js provides functionality to the "terminal" featured in my website.
  This includes features such as processing user input, connecting file run commands
  to the main display container, displaying text to the terminal, basic commands like 
  clear, and primary prompt string behavior.
*/

// whoami --------------------------------------------------------------------------|
// clear ---------------------------------------------------------------------------|
// run -----------------------------------------------------------------------------|
// primary prompt string -----------------------------------------------------------|
// collapse ------------------------------------------------------------------------|
// help ----------------------------------------------------------------------------|
// echo ----------------------------------------------------------------------------|
// insertion point -----------------------------------------------------------------|
// pwd -----------------------------------------------------------------------------|
// cd ------------------------------------------------------------------------------|
// up/down arrow keys --------------------------------------------------------------|

// primary prompt string -----------------------------------------------------------|
const terminalPanel = document.querySelector(".terminal");
const terminalOutput = document.getElementById("terminalOutput");
const terminalPrompt = document.getElementById("terminalPrompt");
const terminalInput = document.getElementById("terminalInput");
const terminalPath = document.getElementById("terminalPath");

let terminalDirectory = "~";
let commandHistory = [];
let historyIndex = -1;

const fileCommands = {
  about: "./src/explorer-code-files/about.md",
  resume: "./src/explorer-code-files/resume.cpp",
  contact: "./src/explorer-code-files/contact.py",
  projects: "./src/explorer-code-files/projects.php",
  readme: "README.md",
  weather: "./src/explorer-code-files/extra-code-files/weather.js",
  feed: "./src/explorer-code-files/extra-code-files/feed.xml",
  blog: "./src/explorer-code-files/extra-code-files/blog.md",
  hobbies: "./src/explorer-code-files/extra-code-files/hobbies.json"
};

// help ----------------------------------------------------------------------------|
const helpText = [
  "whoami",
  "clear",
  "run <file>",
  "collapse",
  "help",
  "echo <text>",
  "pwd",
  "cd [~|portfolio|src|extra]"
].join("\n");

function addTerminalLine(text = "") {
  const line = document.createElement("div");
  line.textContent = text;
  terminalOutput.insertBefore(line, terminalPrompt);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function addCommandLine(command) {
  const line = document.createElement("div");

  const user = document.createElement("span");
  user.className = "terminal-user";
  user.textContent = "visitor";

  const separator = document.createTextNode("@");

  const host = document.createElement("span");
  host.className = "terminal-host";
  host.textContent = "pachrijam.github.io";

  const prompt = document.createElement("span");
  prompt.className = "terminal-command-prompt";
  prompt.textContent = `:${terminalDirectory}$ `;

  line.append(user, separator, host, prompt, document.createTextNode(command));
  terminalOutput.insertBefore(line, terminalPrompt);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// run -----------------------------------------------------------------------------|
function runFile(fileName) {
  const normalizedName = fileName
    .replace(/^\.\/|^src\/explorer-code-files\/|^extra-code-files\//, "")
    .replace(/\.(md|cpp|py|php|js|xml|json)$/i, "")
    .toLowerCase();
  const filePath = fileCommands[normalizedName];

  if (!filePath) {
    addTerminalLine(`run: file not found: ${fileName}`);
    return;
  }

  const fileButton = document.querySelector(`.file-item[data-file="${filePath}"]`);
  if (!fileButton) {
    addTerminalLine(`run: could not open: ${fileName}`);
    return;
  }

  fileButton.click();
  addTerminalLine(`Opened ${filePath}`);
}

// collapse ------------------------------------------------------------------------|
function collapseTerminal() {
  terminalPanel.classList.toggle("is-collapsed");
}

// cd ------------------------------------------------------------------------------|
function changeDirectory(directory) {
  if (!directory || directory === "~" || directory === "/") {
    terminalDirectory = "~";
  } else if (directory === "portfolio" || directory === "./") {
    terminalDirectory = "~/portfolio";
  } else if (directory === "src") {
    terminalDirectory = "~/portfolio/src";
  } else if (directory === "extra" || directory === "extra-code-files") {
    terminalDirectory = "~/portfolio/src/explorer-code-files/extra-code-files";
  } else if (directory === "..") {
    if (terminalDirectory === "~/portfolio/src/explorer-code-files/extra-code-files") {
      terminalDirectory = "~/portfolio/src";
    } else if (terminalDirectory !== "~") {
      terminalDirectory = "~/portfolio";
    }
  } else {
    addTerminalLine(`cd: no such directory: ${directory}`);
    return;
  }

  terminalPath.textContent = terminalDirectory;
}

// echo ----------------------------------------------------------------------------|
// insertion point -----------------------------------------------------------------|
function executeTerminalCommand() {
  const command = terminalInput.value.trim();
  if (!command) {
    return;
  }

  addCommandLine(command);
  commandHistory.push(command);
  historyIndex = commandHistory.length;
  terminalInput.value = "";

  const [action, ...args] = command.split(/\s+/);
  const argument = args.join(" ");

  // whoami --------------------------------------------------------------------------|
  if (action === "whoami") {
    addTerminalLine("visitor");
  // clear ---------------------------------------------------------------------------|
  } else if (action === "clear") {
    terminalOutput.replaceChildren();
    terminalOutput.appendChild(terminalPrompt);
  // run -----------------------------------------------------------------------------|
  } else if (action === "run") {
    runFile(argument);
  // pwd -----------------------------------------------------------------------------|
  } else if (action === "pwd") {
    addTerminalLine(terminalDirectory.replace("~", "/home/visitor"));
  // cd ------------------------------------------------------------------------------|
  } else if (action === "cd") {
    changeDirectory(argument);
  // collapse ------------------------------------------------------------------------|
  } else if (action === "collapse") {
    collapseTerminal();
  // help ----------------------------------------------------------------------------|
  } else if (action === "help") {
    addTerminalLine(helpText);
  // echo ----------------------------------------------------------------------------|
  } else if (action === "echo") {
    addTerminalLine(argument);
  } else {
    addTerminalLine(`${action}: command not found`);
  }
}

terminalInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    executeTerminalCommand();
  // up/down arrow keys --------------------------------------------------------------|
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    if (historyIndex > 0) {
      historyIndex -= 1;
      terminalInput.value = commandHistory[historyIndex];
    }
  } else if (event.key === "ArrowDown") {
    event.preventDefault();
    if (historyIndex < commandHistory.length - 1) {
      historyIndex += 1;
      terminalInput.value = commandHistory[historyIndex];
    } else {
      historyIndex = commandHistory.length;
      terminalInput.value = "";
    }
  }
});

terminalPrompt.addEventListener("click", () => {
  terminalInput.focus();
});

terminalInput.focus();

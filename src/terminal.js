/*
  terminal.js provides functionality to the "terminal" featured in my website.
  This includes features such as processing user input, connecting file run commands
  to the main display container, displaying text to the terminal, basic commands like 
  clear, and primary prompt string behavior.
*/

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
  "whoami \t\t - who are you?",
  "pwd \t\t - print working directory",
  "run <file> \t - run explorer files",
  "cd <file> \t - navigate explorer files",
  "about \t\t - who am I?",
  "help \t\t - print list of commands",
  "echo <text> \t - print to the terminal",
  "clear \t\t - clear the terminal"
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
function openFile(fileName, renderMarkdown = false) {
  const normalizedName = fileName
    .replace(/^\.\/|^src\/explorer-code-files\/|^extra-code-files\//, "")
    .replace(/\.(md|cpp|py|php|js|xml|json)$/i, "")
    .toLowerCase();
  const filePath = fileCommands[normalizedName];

  if (!filePath) {
    addTerminalLine(`file not found: ${fileName}`);
    return;
  }

  const fileButton = document.querySelector(`.file-item[data-file="${filePath}"]`);
  if (!fileButton) {
    addTerminalLine(`could not open: ${fileName}`);
    return;
  }

  fileButton.click();
  addTerminalLine(`Opened ${filePath}`);

  if (renderMarkdown) {
    const runButton = document.getElementById("markdownRunButton");
    let attempts = 0;
    const waitForRunButton = () => {
      attempts += 1;
      if (runButton && !runButton.hidden) {
        runButton.click();
      } else if (attempts < 20) {
        window.setTimeout(waitForRunButton, 25);
      }
    };
    window.setTimeout(waitForRunButton, 25);
  }
}

// about ---------------------------------------------------------------------------|
function printAboutBlurb() {
  addTerminalLine("Hi! My name is Paul Allen\n\nI am student at Rensselear Polytechnic Institute studying\nInformation Technology & Web Science and Computer Engineering");
}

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
    terminalInput.focus();
  // run -----------------------------------------------------------------------------|
  } else if (action === "run") {
    openFile(argument, true);
  // pwd -----------------------------------------------------------------------------|
  } else if (action === "pwd") {
    addTerminalLine(terminalDirectory.replace("~", "/home/visitor"));
  // cd ------------------------------------------------------------------------------|
  } else if (action === "cd") {
    openFile(argument);
  // about ---------------------------------------------------------------------------|
  } else if (action === "about") {
    printAboutBlurb();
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

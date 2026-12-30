<a href="https://pachrijam.github.io">
  <img src="./documentation/README/title.png"/>
</a>

## Welcome to my Personal Website

This repository contains the source for [Paul Allen's portfolio website](https://pachrijam.github.io/), a responsive portfolio presented as an interactive developer workspace. Browse projects, a resume, and personal information through the Explorer, or use the Terminal and Featured panels.

## Features

- **Explorer:** Browse portfolio content, including an about page, resume, projects, contact information, blog, hobbies, and weather.
- **Editor:** View source files with syntax highlighting and use **Run** to open supported previews.
- **Terminal:** Use portfolio-specific commands to navigate and open Explorer files.
- **Featured:** View selected media and project highlights.
- **Responsive workspace:** Switch between panels on smaller screens and resize or collapse panels on larger screens.
- **Settings page:** Open the dedicated settings page from the sidebar.

## Tech Stack

The site is built with HTML, CSS, and vanilla JavaScript, with no build step or package installation required. It loads Highlight.js for syntax highlighting, Marked and DOMPurify for Markdown previews, and PDF.js for the resume preview through CDNs. Weather previews retrieve data from the National Weather Service and Open-Meteo.

## Terminal Commands

Enter `help` in the Terminal panel to see the available commands:

| Command | Description |
| --- | --- |
| `help` | List available commands |
| `about` | Display a brief introduction |
| `whoami` | Print the current visitor name |
| `pwd` | Print the simulated working directory |
| `cd <file>` | Open a portfolio file in the Editor |
| `run <file>` | Open a portfolio file and run its supported preview |
| `echo <text>` | Print text in the terminal |
| `clear` | Clear the terminal output |

For example, `run projects` opens the projects preview. File names can be entered without their file extension.

## File Structure
```
.
├── .github
│   ├── copilot
│   └── workflows
├── .gitignore
├── LICENSE
├── README.md
├── documentation
│   ├── balsamiq_markup.jpeg
│   └── progress-updates
├── index.html
├── pages
│   └── settings.html
├── resources
│   ├── css
│   │   ├── contact.css
│   │   ├── index.css
│   │   ├── settings.css
│   │   └── weather.css
│   └── images
│       ├── bgs
│       ├── explorer
│       ├── favicon.png
│       ├── featured-previews
│       ├── sidebar-icons
│       └── terminal
└── src
    ├── contact.js
    ├── explorer-code-files
    │   ├── about.md
    │   ├── contact.py
    │   ├── extra-code-files
    │   │   ├── blog.md
    │   │   ├── feed.xml
    │   │   ├── hobbies.json
    │   │   └── weather.js
    │   ├── projects.php
    │   └── resume.cpp
    ├── explorer-output-files
    │   ├── contact.html
    │   ├── extra-output-files
    │   │   ├── hobbies.md
    │   │   └── weather.html
    │   ├── projects.md
    │   └── resume.pdf
    ├── index.js
    ├── settings.js
    └── terminal.js
```
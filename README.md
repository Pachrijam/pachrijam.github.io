<a href="https://pachrijam.github.io">
  <img src="./documentation/README/title.png"/>
</a>

<h1 align="center">
  Welcome to my Personal Website!
</h1>

<img src="./documentation/README/home.jpeg">

This repository contains the source code for [Paul Allen's portfolio website](https://pachrijam.github.io/), a responsive portfolio presented as an interactive developer workspace. Browse projects, a resume, and personal information through the "Explorer", or use the "Terminal" and "Featured" panels.

## Features

<video controls>
  <source src="./documentation/README/terminal_demo.mp4" type="video/mp4">
</video>

<p>
  <strong>Explorer:</strong> Browse portfolio content, including an about page, resume, projects, contact information, blog, hobbies, and weather
</p>
<p>
  <strong>Editor:</strong> View source files with syntax highlighting.
</p>
<p>
  <strong>Run</strong> opens supported previews.
</p>
<p>
  <strong>Terminal:</strong> Uses portfolio-specific commands to navigate and open Explorer files.
</p>
<p>
  <strong>Featured:</strong> View selected media and project highlights.
</p>
<p>
  <strong>Responsive workspace:</strong> Switch between panels on smaller screens and resize or collapse panels on larger screens.
</p>
<p>
  <strong>Settings page:</strong> Open the dedicated settings page from the sidebar.
</p>
<p>
  <strong>Background picker:</strong> Choose an editor background from a scrollable image carousel; choices persist when returning to the homepage.
</p>

## Tech Stack

The site is built with HTML, CSS, and vanilla JavaScript, with no package installation required. A small Python script generates the background image index before GitHub Pages deployment. The site loads Highlight.js for syntax highlighting, Marked and DOMPurify for Markdown previews, and PDF.js for the resume preview through CDNs. Weather previews retrieve data from the National Weather Service and Open-Meteo.

## Background Images

Add supported image files (`.avif`, `.bmp`, `.gif`, `.jpeg`, `.jpg`, `.png`, `.svg`, or `.webp`) to `resources/images/bgs`. The Pages workflow regenerates the carousel image index and deploys on pushes to `main`. To refresh the index for a local preview, run `python src/generate_background_manifest.py`.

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
│       │   └── backgrounds.json
│       ├── explorer
│       ├── favicon.png
│       ├── featured-previews
│       ├── sidebar-icons
│       └── terminal
└── src
    ├── generate_background_manifest.py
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

## What I learned

<p>
  In the process of creating this website I learnewd, refined, and improved these skills:
</p>

- Constant Integration & Constant Deployment (simple)
- GitHub, specifically pull requests, issues, and branching
- UI/UX
- copilot fusion
- html5
- css3
- agent orchestration and evaluting
- compatibility across multiple viewports
- balsamiq
- javaScript

## Takeaways
<p>
  I did this project towards the end of my freshman fall semester and it really helped my solidfy my understanding of html, css, and basic non-framework development. However I feel that I still haven't gained more insight into how to use javascript or more complex css features i.e. "@". I will solidfy my understanding of js through freecodecamp and css I can learn more features on the fly.
</p>

## What's Next

<p>
  Here are a list of things for me to either improve or just learn in general:
</p>

- Development using a framework (node, react, etc)
- backend languages such as php, njs, etc.
- minimizing token usage by using anthropics prompt documentation
- more comformatibility in js, use freecodecamp
- use of figma for web design
- more professional workflows using github actions.
- More javaScript should be written by hand
- better css files, spread apart, comments when necessary
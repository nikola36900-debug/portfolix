<div align="center">

<img src="assets/preview/hero.png" alt="Priyas Sarkar Portfolio Hero" width="100%" />

# **PORTFOLIX** — Priyas Sarkar

### `const me = "Priyas Sarkar";`

**B.Tech CSE (AI & ML) · Techno India University, Tripura · `always_learning()`**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-0C0C0E?style=for-the-badge&logo=javascript&logoColor=F7DF1E)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Zero Build](https://img.shields.io/badge/Zero_Build-Single_File-E51919?style=for-the-badge)](#quick-start)
[![Responsive](https://img.shields.io/badge/Design-Editorial_Dark-141418?style=for-the-badge)](#visual-tour)

[**Live Demo GIF**](#-live-intro-animation) · [**Watch MP4 Video**](assets/preview/demo.mp4) · [**Visual Tour**](#-visual-tour) · [**Terminal Commands**](#-interactive-zsh-terminal) · [**Contact**](#-connect)

</div>

---

## ⚡ About This Project

**Portfolix** is a dark obsidian editorial portfolio featuring a live **Figma-style blueprint & multiplayer cursor construction intro**. On load, cursor arrows orbit a monogram emblem, draw pixel-accurate blue wireframe selection boxes around every layout section, write the giant crimson **`PORTFOLIO`** title letter-by-letter, and type every hero line live before dissolving cleanly into the finished site.

Below the hero sits a complete single-page developer profile covering **About / Whoami**, **Education**, **Skills** (with animated progress bars), **Focus Areas**, an interactive **`priyas@sarkar:~$` Zsh Terminal**, and direct **Contact** links with one-click copy.

---

## 🎬 Live Intro Animation

> **Auto-playing GIF preview** of the ~9.4s blueprint construction & live typewriter sequence (with **Replay intro** and **Skip intro →** controls built right into the site).

<div align="center">
  <img src="assets/preview/demo.gif" alt="Animated Blueprint Construction Intro Demo" width="100%" />
  <br /><br />
  <a href="assets/preview/demo.mp4">
    <img src="https://img.shields.io/badge/▶_WATCH_FULL_MP4_DEMO-E51919?style=for-the-badge&logo=github&logoColor=white" alt="Watch MP4 Demo" />
  </a>
</div>

---

## 🖼️ Visual Tour

<table>
  <tr>
    <td width="50%" align="center">
      <img src="assets/preview/intro-construction.png" alt="Blueprint Construction Mode" width="100%" />
      <br />
      <sub><b>Blueprint Intro</b> — live wireframes, cursors &amp; typing caret</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/preview/skills.png" alt="Technical Stack Section" width="100%" />
      <br />
      <sub><b>Technical Stack</b> — animated proficiency bars &amp; toolkit</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="assets/preview/terminal.png" alt="Interactive Zsh Terminal" width="100%" />
      <br />
      <sub><b>Interactive Zsh Terminal</b> — <code>priyas@sarkar:~$</code> with live clock</sub>
    </td>
    <td width="50%" align="center">
      <img src="assets/preview/interests.png" alt="Focus Areas Grid" width="100%" />
      <br />
      <sub><b>Focus Areas</b> — editorial hairline grid with hover ticks</sub>
    </td>
  </tr>
</table>

<div align="center">
  <img src="assets/preview/mobile.png" alt="Mobile Responsive Layout" width="320" />
  <br />
  <sub><b>Mobile Ready</b> — responsive hero, stacked stats, slide-down menu &amp; touch-friendly terminal chips</sub>
</div>

---

## ✨ Key Features

- **Figma-Style Construction Intro (~9.4s)** — Orbiting white cursor arrows draw dashed guides, corner drag handles, and real `W × H` pixel dimension badges while revealing every hero element cleanly.
- **Live Typewriter & Letter Reveal** — Giant crimson **`PORTFOLIO`** writes letter-by-letter while `Hello, I'm`, **`PRIYAS SARKAR.`**, role, bio, and `const me = "Priyas Sarkar";` type out with a blinking accent caret.
- **Interactive Zsh Terminal (`priyas@sarkar:~$`)** — Supports typing, clickable quick-command chips, `↑`/`↓` command history, `Tab` autocomplete, inline skill progress bars, and live theme switching.
- **3 Dynamic Accent Themes** — Switch the entire portfolio's palette live from the terminal between **`crimson`** (`#e51919`), **`emerald`** (`#10b981`), and **`blueprint`** (`#3b82f6`).
- **Click-to-Enlarge Portrait Lightbox** — View the full portrait (`mep.jpg`) from either the hero cutout or the About section (`Esc` to close).
- **Live Clock & Instant Copy** — Real-time local clock in both the navbar and terminal header, plus one-click copy-to-clipboard for email.
- **Self-Contained Zero-Build Deployment** — `index.html` bundles all styles, scripts, and images inline so it works instantly anywhere with zero build step or broken paths.
- **Accessible & Motion-Aware** — Respects `prefers-reduced-motion` and provides **Skip intro →** and **Replay intro** controls.

---

## ⌨️ Interactive Zsh Terminal

Scroll to the **Terminal** section (or click **`>_`** in the navbar) and run any command below:

| Command | Description |
| :--- | :--- |
| `help` | List all available shell commands |
| `whoami` | Show bio, university, program, focus & `always_learning()` status |
| `education` | Display academic timeline and core coursework |
| `skills` | Render technical skills with inline colored progress bars |
| `interests` | List AI, ML, Web Dev, Open Source, DSA & New Tech focus areas |
| `contact` | Show clickable Gmail, GitHub, LinkedIn & X / Twitter links |
| `theme [name]` | Switch site accent theme: `crimson`, `emerald`, or `blueprint` |
| `date` | Print current local timestamp |
| `clear` | Clear the terminal output |

---

## 📂 Project Structure

```text
portfolix/
├── index.html                  # Self-contained production portfolio (inlined CSS, JS & images)
├── styles.css                  # Source stylesheet (themes, layout, responsive & intro rules)
├── script.js                   # Source script (blueprint intro engine, typewriter, terminal, lightbox)
├── assets/
│   ├── portrait-cutout.png     # Background-removed monochrome cutout portrait
│   ├── mep.jpg                 # Original portrait used in About & lightbox modal
│   └── preview/
│       ├── demo.gif            # Animated intro & hero preview (inline README video)
│       ├── demo.mp4            # Full MP4 demo video
│       ├── hero.png            # Desktop hero screenshot
│       ├── intro-construction.png  # Mid-intro blueprint construction frame
│       ├── skills.png          # Technical stack & progress bars screenshot
│       ├── terminal.png        # Interactive zsh terminal screenshot
│       ├── interests.png       # Focus areas grid screenshot
│       └── mobile.png          # Mobile responsive screenshot
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Option 1 — Open Directly
Just double-click **`index.html`** — no dependencies, bundlers, or installs needed.

### Option 2 — Local Server
```bash
git clone https://github.com/nikola36900-debug/portfolix.git
cd portfolix
python -m http.server 5500
```
Then visit `http://127.0.0.1:5500`.

### Option 3 — Deploy on GitHub Pages
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Choose **`main`** / **`/ (root)`** and click **Save**.

---

## 🤝 Connect

> **Open to internships, collaborations & tech conversations.**

<div align="center">

[![Gmail](https://img.shields.io/badge/Gmail-nikola36900@gmail.com-E51919?style=for-the-badge&logo=gmail&logoColor=white)](mailto:nikola36900@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-nikola36900--debug-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/nikola36900-debug)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Priyas_Sarkar-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/priyas-sarkar-03040642a)
[![X](https://img.shields.io/badge/X-@NikolaTesl9450-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/NikolaTesl9450)

<br />

<sub>Built with passion by <b>Priyas Sarkar</b> · B.Tech CSE (AI &amp; ML), TIUT, Tripura</sub>

</div>

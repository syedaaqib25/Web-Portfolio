# Syed Aqib — Developer Portfolio

[![Live Site](https://img.shields.io/badge/Live%20Demo-Vercel-2dd4bf?style=flat-square&logo=vercel&logoColor=071312)](https://web-portfolio-iota-hazel.vercel.app/)
[![HTML5](https://img.shields.io/badge/HTML5-Static-0e131b?style=flat-square&logo=html5&logoColor=e34f26)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Modern%20UI-0e131b?style=flat-square&logo=css3&logoColor=1572b6)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES-0e131b?style=flat-square&logo=javascript&logoColor=f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

A fast, zero-build personal developer portfolio for **Syed Aqib** — Software Developer at **TCS, Hyderabad** and **LPU (`B.Tech` CSE)** alumnus — built with semantic HTML, modern CSS, and vanilla JavaScript for instant static deployment on Vercel.

**Live URL:** [web-portfolio-iota-hazel.vercel.app](https://web-portfolio-iota-hazel.vercel.app/)

---

## Highlights & Features

- **Cohesive Obsidian Slate & Teal-Mint Design:** Dark astronomical theme paired with self-hosted open-license typography (`Special Gothic Expanded One`, `Plus Jakarta Sans`, and `JetBrains Mono`).
- **Canvas Space Environment:** Animated starfield, cursor-reactive blackhole accretion parallax, shooting stars, and interactive project constellation particles with persistent ambient toggle controls.
- **Scroll Choreography & Accessibility:**
  - `IntersectionObserver`-driven fade-in and fade-out reveals across headings, cards, and footer blocks, including directional left/right `#about` emergence.
  - Strictly honors `prefers-reduced-motion` by default with an optional, persistent **Enable animations** control in the Hero banner, Command Menu, and Terminal.
- **Modern Browser Capabilities (Zero Dependencies):**
  - **Command Menu (`Ctrl+K` / `Search`):** Keyboard-navigable quick launcher for sections, actions, ambient FX, audio, animations, and external profiles.
  - **Interactive Terminal (`>_`):** Built-in terminal supporting `help`, `whoami`, `journey`, `skills`, `projects`, `motion`, `contact`, `clear`, and `exit`.
  - **CSS View Transitions API:** Smooth animated category filtering across **Languages**, **Frameworks**, and **Tools**.
  - **Web Audio API Synth:** Optional mute/unmute micro-feedback tones without external audio files.
- **Interactive Journey & Stack:** Scroll-linked vertical dot-to-dot timeline (`Govt. Higher Secondary School` → `LPU, Phagwara` → `TCS, Hyderabad`) and interactive tech-stack badges showing project usage hints.
- **GitHub Activity & 365-Day Contribution Heatmap:** Fetches public GitHub profile metrics, language breakdown, a full-year contribution heatmap, and recently pushed repository activity with `sessionStorage` caching and offline fallbacks.
- **Featured Projects & Case Studies:**
  - **Institute App** (`Kotlin`, `XML`, `Firebase`) — Android attendance and academic schedule companion ([Repository](https://github.com/syedaaqib25/EdututePrototype2)).
  - **Mini Desk** (`React`, `Node.js`, `Express`, `PostgreSQL`, `Prisma`) — Full-stack helpdesk ticketing platform with role-based workflows and SLA tracking ([Live Demo](https://helpdesk-mini-project.vercel.app) · [Repository](https://github.com/syedaaqib25/helpdesk-mini-project)).
- **Contact Bento & Form:** Direct Formspree submission with input validation and `mailto:` fallback, live **IST** availability indicator, one-click email copy, and downloadable contact card (`syed-aqib.vcf`) & resume (`syedgencv.pdf`).

---

## Project Structure

```text
Web-Portfolio/
├── index.html          # Semantic single-page structure, dialogs, and metadata
├── styles.css          # Theme tokens, responsive grid/timeline, View Transitions & reveal rules
├── script.js           # Observers, GitHub heatmap/repo client, terminal, palette, canvas FX & form logic
├── assets/
│   ├── fonts/          # Self-hosted Google Fonts & OFL licenses
│   ├── icons/          # Bundled Devicon SVGs & MIT license
│   ├── pic.jpeg        # Portrait photo
│   ├── andinstu.jpeg   # Institute App preview
│   ├── HelpDesk.png    # Mini Desk preview
│   ├── syedgencv.pdf   # Resume PDF
│   └── syed-aqib.vcf   # Downloadable vCard contact
├── .gitignore
└── .vercelignore
```

---

## Local Preview & Deployment

### Preview Locally
No `npm install`, bundler, or build step is required. Serve the root folder with any static HTTP server:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in your browser.

### Vercel Deployment
The repository is configured for zero-config static deployment on Vercel:
1. Push commits to the `main` branch on GitHub.
2. Vercel serves `index.html`, `styles.css`, `script.js`, and `assets/` directly from the root directory with no build step needed.

---

## Contact

- **Email:** [syedaqib2742@gmail.com](mailto:syedaqib2742@gmail.com)
- **GitHub:** [@syedaaqib25](https://github.com/syedaaqib25)
- **LinkedIn:** [syed-aaqib](https://www.linkedin.com/in/syed-aaqib/)

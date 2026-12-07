# Syed Aqib — Developer Portfolio

[![Live Site](https://img.shields.io/badge/Live%20Demo-Vercel-2dd4bf?style=flat-square&logo=vercel&logoColor=071312)](https://web-portfolio-iota-hazel.vercel.app/)
[![HTML5](https://img.shields.io/badge/HTML5-Static-0e131b?style=flat-square&logo=html5&logoColor=e34f26)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Modern%20UI-0e131b?style=flat-square&logo=css3&logoColor=1572b6)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla%20ES-0e131b?style=flat-square&logo=javascript&logoColor=f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

Syed Aqib’s portfolio uses HTML, CSS and vanilla JavaScript. It runs without a build step. A Node.js function handles Gemini chat on the server.

**Live URL:** [web-portfolio-iota-hazel.vercel.app](https://web-portfolio-iota-hazel.vercel.app/)

---

## Highlights & Features

- **Cohesive Obsidian Slate & Teal-Mint Design:** Dark astronomical theme paired with self-hosted open-license typography (`Special Gothic Expanded One`, `Plus Jakarta Sans`, and `JetBrains Mono`).
- **Canvas Space Environment:** Animated starfield, cursor-reactive blackhole accretion parallax, shooting stars, and interactive project constellation particles with persistent ambient toggle controls.
- **Scroll Choreography & Accessibility:**
  - `IntersectionObserver`-driven fade-in and fade-out reveals across headings, cards, and footer blocks, including directional left/right `#about` emergence.
  - Motion follows the device setting by default. Journey cards slide in on desktop and rise into place on phones.
- **Portfolio terminal:** Hover over Terminal or tap its info icon for a quick guide. Open it to ask about Aqib’s work, or enter a command.
  - `help`, `whoami`, `journey`, `skills`, `projects`, `contact`, `clear` and `exit` run locally.
  - `sound on/off`, `motion on/off/auto` and `fx on/off` control tones, animations and the background. Preferences persist in the browser. Sound is enabled by default and starts with a user gesture.
  - Other questions go to Gemini through `/api/chat`. Replies contain 4–7 short lines. The browser keeps only the last three question/answer pairs for context and sends them with follow-ups. `clear` clears the transcript and context, and cancels any pending reply in the browser.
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
├── script.js           # Navigation, GitHub activity, terminal, canvas FX and forms
├── api/chat.js         # Gemini endpoint for Vercel and the local server
├── preview.cjs         # Local-only preview server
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

### Preview locally

Use Node.js 22 or newer. Set `GEMINI_API_KEY` in the server environment before starting. Never paste a key into client code, the terminal on the site or a tracked file.

```powershell
node preview.cjs
```

Open [the local portfolio](http://127.0.0.1:8765/). No package install is needed. Static servers can display the site and run the built-in commands, but do not run the chat endpoint.

### Hosting

Vercel serves the static files and runs `api/chat.js` as a Node.js function. Configure `GEMINI_API_KEY` as a server environment variable and optionally set `GEMINI_MODEL` to a model supporting structured output. The chat endpoint permits 12 requests per minute per IP per server instance. This is a local limit, not a shared quota across instances.

---

## Contact

- **Email:** [syedaqib2742@gmail.com](mailto:syedaqib2742@gmail.com)
- **GitHub:** [@syedaaqib25](https://github.com/syedaaqib25)
- **LinkedIn:** [syed-aaqib](https://www.linkedin.com/in/syed-aaqib/)

\# albert — Interactive Physics Lab 🧪⚡



A clean, lightweight, bilingual (Hebrew / English) interactive physics laboratory built with vanilla HTML, CSS, and JavaScript. Designed for teachers, students, and curious minds, featuring tactile Web Audio sound effects and instant URL-based experiment sharing.



\## ✨ Current Features

\- \*\*Clean Monday-inspired UI:\*\* Light, colorful, card-based interface with real-time metrics and formulas.

\- \*\*Bilingual Support (HE / EN):\*\* Full RTL/LTR switching with localized physics terminology.

\- \*\*Tactile Sound FX (`sound.js`):\*\* Procedural Web Audio API clicks, pops, chimes, and physics feedback (zero external audio files).

\- \*\*Share with a Friend:\*\* Generates a direct URL encoding the active simulation and all current slider parameters.

\- \*\*Zero Dependencies:\*\* Runs directly in any browser or via GitHub Pages.



\## 📂 Project Structure

```text

albert/

├── index.html          # Main layout, tabs, and footer

├── style.css           # Clean light theme and responsive layout

├── i18n.js             # Hebrew \& English dictionary

├── sound.js            # Web Audio API tactile sound synthesizer

├── sim-projectile.js   # Simulation 1: Projectile Motion \& Velocity Vectors

├── sim-incline.js      # Simulation 2: Inclined Plane, Friction \& Forces

├── sim-optics.js       # Simulation 3: Converging \& Diverging Lenses

├── sim-collisions.js   # Simulation 4: 1D Elastic \& Inelastic Collisions

└── app.js              # Core controller, URL state sync, and animation loop

```



\## 🗺️ Roadmap — Where We Left Off

To add the next planned modules, follow the modular pattern below:



1\. \*\*\[ ] Simple Pendulum (`sim-pendulum.js`)\*\*

&#x20;  - Controls: String length ($L$), initial angle ($\\theta\_0$), gravity ($g$).

&#x20;  - Metrics: Period ($T = 2\\pi\\sqrt{L/g}$), frequency ($f$), max velocity.

&#x20;  - Sound idea: Subtle metronome click every time the bob crosses the equilibrium center.



2\. \*\*\[ ] Waves \& Interference (`sim-waves.js`)\*\*

&#x20;  - Controls: Frequency, amplitude, wavelength, and wave superposition mode.

&#x20;  - Metrics: Wave speed ($v = \\lambda f$), period ($T$).



3\. \*\*\[ ] Optional Future Ideas\*\*

&#x20;  - Circular Motion / Gravitation

&#x20;  - Ohm's Law \& Simple Circuits



\## 🛠️ How to Add a New Simulation Module

1\. Create `sim-<name>.js` exporting `{ state, getControls, setParam, reset, togglePlay, getMetrics, update, draw }`.

2\. Add a `<button class="tab" data-sim="<name>">` and `<script src="sim-<name>.js">` in `index.html`.

3\. Add the matching dot color class in `style.css`.

4\. Add Hebrew \& English labels and formula strings in `i18n.js`.

5\. Register `<name>` inside `SIMS`, `titleMap`, and `formulaMap` in `app.js`.



\---



\*\*Created by tgsofts\*\*  

📞 0525914007  

✉️ tziongvili@gmail.com




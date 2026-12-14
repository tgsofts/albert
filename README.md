# albert — Interactive Physics Lab 🧪⚡

A clean, lightweight, bilingual (Hebrew / English) interactive physics laboratory built with vanilla HTML, CSS, and JavaScript. Designed for teachers, students, and curious minds, featuring tactile Web Audio sound effects, quick experiment presets, and instant URL-based experiment sharing.

## ✨ Current Features
- **8 Interactive Simulations:** Covering mechanics, optics, waves, gravitation, and electricity.
- **Quick Experiment Presets (`presets.js`):** One-click scenario chips (e.g., *Moon Launch*, *Destructive Interference*, *Magnifier*) to jump straight into key physics phenomena.
- **Clean Monday-Inspired UI & Mobile-First Navigation:** Light, colorful, card-based interface with smooth horizontal tab scrolling on mobile, real-time metrics, and formulas.
- **Bilingual Support (HE / EN):** Full RTL/LTR switching with localized physics terminology.
- **Tactile Sound FX (`sound.js`):** Procedural Web Audio API clicks, pops, chimes, and physics feedback (zero external audio files).
- **Share with a Friend:** Generates a direct URL encoding the active simulation and all current slider parameters.
- **Zero Dependencies:** Runs directly in any browser or via GitHub Pages.

## 📂 Project Structure
```text
albert/
├── index.html          # Main layout, tabs, and footer
├── style.css           # Clean light theme, mobile tab carousel, and responsive layout
├── i18n.js             # Hebrew & English dictionary
├── sound.js            # Web Audio API tactile sound synthesizer
├── presets.js          # Quick experiment presets for all simulations
├── sim-projectile.js   # Simulation 1: Projectile Motion & Velocity Vectors
├── sim-incline.js      # Simulation 2: Inclined Plane, Friction & Forces
├── sim-optics.js       # Simulation 3: Converging & Diverging Lenses
├── sim-collisions.js   # Simulation 4: 1D Elastic & Inelastic Collisions
├── sim-pendulum.js     # Simulation 5: Simple Pendulum & Harmonic Motion
├── sim-waves.js        # Simulation 6: Waves & Superposition Interference
├── sim-orbit.js        # Simulation 7: Gravitation & Circular Orbital Motion
├── sim-ohm.js          # Simulation 8: Ohm's Law & Simple Electric Circuits
└── app.js              # Core controller, URL state sync, and animation loop
```

## 🛠️ How to Add a New Simulation Module
1. Create `sim-<name>.js` exporting `{ state, getControls, setParam, reset, togglePlay, getMetrics, update, draw }`.
2. Add a `<button class="tab" data-sim="<name>">` and `<script src="sim-<name>.js">` in `index.html`.
3. Add the matching dot color class in `style.css`.
4. Add Hebrew & English labels and formula strings in `i18n.js`.
5. Add quick experiment presets for `<name>` in `presets.js`.
6. Register `<name>` inside `SIMS`, `titleMap`, and `formulaMap` in `app.js`.

## 💡 Future Expansion Ideas
- **Thermodynamics & Ideal Gas:** Piston volume, temperature, and pressure particle simulation.
- **Magnetic Fields & Lorentz Force:** Charged particle deflection in a uniform magnetic field.
- **Export Canvas Snapshot:** Download the current experiment diagram as a PNG image for worksheets.

---

**Created by tgsofts**  
📞 0525914007  
✉️ tziongvili@gmail.com

const SIM_PRESETS = {
  projectile: [
    { he: "טווח מקסימלי (45°)", en: "Max Range (45°)", params: { v0: 30, angle: 45, g: 9.8 } },
    { he: "זריקה על הירח", en: "Moon Launch", params: { v0: 25, angle: 45, g: 1.6 } },
    { he: "שיגור תלול (75°)", en: "High Arc (75°)", params: { v0: 35, angle: 75, g: 9.8 } }
  ],
  incline: [
    { he: "מדרון חלק (ללא חיכוך)", en: "Frictionless", params: { angle: 30, mass: 5, mu: 0 } },
    { he: "חיכוך סטטי (נעצר)", en: "Static Hold", params: { angle: 20, mass: 8, mu: 0.5 } },
    { he: "מגלשה תלולה", en: "Steep Slide", params: { angle: 50, mass: 10, mu: 0.15 } }
  ],
  optics: [
    { he: "זכוכית מגדלת (u < f)", en: "Magnifier (u < f)", params: { type: "converging", f: 120, u: 70, h: 55 } },
    { he: "דמות מוקטנת (u > 2f)", en: "Diminished (u > 2f)", params: { type: "converging", f: 90, u: 250, h: 75 } },
    { he: "עדשה מפזרת", en: "Diverging Lens", params: { type: "diverging", f: 110, u: 180, h: 70 } }
  ],
  collisions: [
    { he: "התנגשות חזיתית אלסטית", en: "Head-On Elastic", params: { mode: "elastic", m1: 4, v1: 7, m2: 4, v2: -7 } },
    { he: "התנגשות פלסטית (נדבקות)", en: "Inelastic Stick", params: { mode: "inelastic", m1: 6, v1: 8, m2: 3, v2: 0 } },
    { he: "משאית מול כדור", en: "Heavy vs Light", params: { mode: "elastic", m1: 10, v1: 6, m2: 1, v2: -4 } }
  ],
  pendulum: [
    { he: "מטוטלת שניות (L≈1m)", en: "Seconds Pendulum", params: { L: 1.0, theta0: 15, g: 9.8 } },
    { he: "זווית גדולה (65°)", en: "Large Angle (65°)", params: { L: 2.5, theta0: 65, g: 9.8 } },
    { he: "כבידת מאדים", en: "Mars Gravity", params: { L: 2.0, theta0: 30, g: 3.7 } }
  ],
  waves: [
    { he: "התאבכות בונה (0°)", en: "Constructive (0°)", params: { mode: "superposition", freq: 1.5, wavelength: 240, amp1: 40, amp2: 40, phase: 0 } },
    { he: "התאבכות הורסת (180°)", en: "Destructive (180°)", params: { mode: "superposition", freq: 1.5, wavelength: 240, amp1: 45, amp2: 45, phase: 180 } },
    { he: "הפרש פאזה (90°)", en: "90° Phase Shift", params: { mode: "superposition", freq: 2.0, wavelength: 200, amp1: 50, amp2: 35, phase: 90 } }
  ],
  orbit: [
    { he: "מסלול נמוך מהיר", en: "Low Fast Orbit", params: { M: 6.0, r: 80, speedMult: 1.5 } },
    { he: "לוויין מרוחק", en: "High Orbit", params: { M: 6.0, r: 175, speedMult: 2 } },
    { he: "כוכב לכת מסיבי", en: "Massive Planet", params: { M: 14.0, r: 130, speedMult: 1 } }
  ],
  ohm: [
    { he: "זרם גבוה (קצר כמעט)", en: "High Current", params: { voltage: 24, resistance: 2 } },
    { he: "מעגל ביתי רגיל", en: "Standard Load", params: { voltage: 12, resistance: 12 } },
    { he: "התנגדות גבוהה", en: "High Resistance", params: { voltage: 9, resistance: 27 } }
  ],
    impulse: [
    { he: "קיר בטון קשיח (Δt קצר)", en: "Hard Wall (Short Δt)", params: { mass: 0.5, v0: 14, contactMs: 15, restitution: 0.8 } },
    { he: "כרית אוויר / מזרון (Δt ארוך)", en: "Airbag Cushion (Long Δt)", params: { mass: 0.5, v0: 14, contactMs: 130, restitution: 0.8 } },
    { he: "פגיעה פלסטית (נעצר בקיר)", en: "Plastic Stop (e=0)", params: { mass: 1.0, v0: 12, contactMs: 50, restitution: 0 } }
  ],
    lorentz: [
    { he: "פרוטון בשדה פנימה (⊗)", en: "Proton in Field (⊗)", params: { chargeSign: 1, bDir: 1, v: 6, B: 0.45, mass: 1 } },
    { he: "אלקטרון (היפוך כיוון)", en: "Electron (Reversed)", params: { chargeSign: -1, bDir: 1, v: 6, B: 0.45, mass: 1 } },
    { he: "חלקיק אלפא כבד (R גדול)", en: "Heavy Alpha Particle", params: { chargeSign: 1, bDir: -1, v: 7, B: 0.3, mass: 4 } }
  ]


};

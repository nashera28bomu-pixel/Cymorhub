/*
  CYMOR central configuration (loaded in <head>, before first paint).
  Everything seasonal lives here — change the dates and the whole festive edition switches on/off.
*/
window.CYMOR_CONFIG = {
  siteName: 'CYMOR TECH SERVICES',
  timezone: 'Africa/Nairobi',

  festive: {
    enabled: true,                          // master switch: false = festive edition never appears
    id: 'christmas-2026',                   // changing this invalidates visitors' saved festive choice
    start: '2026-12-01T00:00:00+03:00',     // first moment of the season (Nairobi time)
    end:   '2027-01-10T23:59:59+03:00',     // last moment — afterwards the site is permanently "original"
    auto: true,                             // true = festive is the default inside the window
    intensity: 'normal',                    // 'subtle' | 'normal' | 'lush'  (scales particle counts)
    snow:   { desktop: 34, mobile: 14 },    // base flake counts (before intensity)
    bokeh:  { desktop: 8,  mobile: 4 },
    sparkleOnClick: true,
    cursorSparkle: true,                    // desktop, fine pointer only
    greeting: 'MERRY CHRISTMAS & HAPPY NEW YEAR 2027',
    footerLines: ['CREATING POSSIBILITIES. ENGINEERING TOMORROW.', 'MERRY CHRISTMAS & A PROSPEROUS 2027.']
  },

  intro: { fullMs: 6200, quickMs: 1800 },   // quick version is used for repeat visits in the same session

  inquiry: {
    // Indicative ranges only — NOT fixed prices. Edit freely.
    budgets: [
      'Under KSh 10,000',
      'KSh 10,000 – 30,000',
      'KSh 30,000 – 75,000',
      'KSh 75,000 – 150,000',
      'KSh 150,000+',
      'Not sure yet — let\'s discuss'
    ],
    timelines: ['As soon as possible', 'Within 2 weeks', 'Within 1 month', '1 – 3 months', 'Flexible']
  }
};

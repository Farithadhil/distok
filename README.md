# DisTok 🎫

**Discounts, Tokens & Vouchers – Made Simple.**

Live app: **https://distok.vercel.app**

A fast, offline-ready **discount voucher, coupon, and drink token generator** built with semantic HTML5, modern CSS3, and modular Vanilla JavaScript — zero frameworks, zero build tools.

## Features

- **Live Real-Time Preview:** Switch between **Print Sheet** (default) and **Digital Card** views; every edit updates instantly on keystroke.
- **Ready-Made Templates:** 4 one-tap cafe templates (*35% Off Coffee*, *Free Latte*, *Buy 1 Get 1*, *Drink Token*) with template-matched right-side vector patterns (roasted coffee beans, botanical leaves, golden crema sparkles, barista rings).
- **Cafe Logo Upload:** Click directly on the voucher card or use the editor to upload a PNG, JPG, WebP, or SVG logo (auto-optimized and saved locally on your device).
- **Custom Brand Colors:** Pick your own **Card**, **Accent**, and **Text** colors with live color swatches and HEX inputs — all cards share a uniform `1200 × 700 px` editorial layout.
- **Smart Expiry Control:** Quick `+7 Days`, `+30 Days`, and `No Expiry` toggles (selecting *No Expiry* removes the date line cleanly across previews, PNGs, and PDFs).
- **Sequential Voucher Numbering:** Optional custom prefix and auto-advancing serial codes (`#CAF-001`, `#CAF-002`, ...) to track redemptions.
- **Dual Export Engines:**
  - **Digital Share (HTML5 Canvas PNG):** Export crisp `1200 × 700 px` PNGs with native mobile Web Share API support and desktop WhatsApp Web fallback.
  - **Print Sheet (jsPDF Vector PDF):** Export multi-page **A4** or **US Letter** PDFs at **24 per sheet (3×8)** or **8 per sheet (2×4)** with hairline dashed cut guides (`0.08 mm`) and crop marks.
- **Offline PWA & Local Privacy:** Works offline at the counter via Service Worker and keeps all settings, logos, and numbering strictly in browser `localStorage`.

## Run Locally

No `npm install` required:

```bash
npm run dev
```

Or simply open `index.html` directly in your browser.

## Deploy

Ready for one-click static deployment on **Vercel** (`vercel.json` included with security headers, caching, and Web Analytics support).

## Project Structure

```text
/
├── index.html               # Mobile-first UI, SEO metadata, JSON-LD, PWA shell
├── css/
│   ├── style.css            # Design system, tactile buttons, tooltips, responsive layout
│   └── print.css            # @media print direct-print stylesheet
├── js/
│   ├── presets/
│   │   └── cafe.js          # Templates, styles, custom brand color resolver & vector patterns
│   ├── renderer-canvas.js   # High-resolution HTML5 Canvas PNG renderer
│   ├── renderer-pdf.js      # jsPDF A4 / US Letter N-up vector PDF generator
│   ├── storage.js           # Versioned localStorage state & backup/restore helpers
│   └── app.js               # Live preview bindings, logo processor, share & print flows
├── manifest.json            # PWA manifest
├── sw.js                    # Offline service worker
├── llms.txt                 # AI search discovery summary
├── robots.txt               # Search crawler rules
├── sitemap.xml              # XML sitemap
├── vercel.json              # Vercel static hosting & headers config
└── package.json             # Zero-dependency `npm run dev` static server
```

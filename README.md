# LogicStage Waitlist Website

Static, zero-build-step waitlist landing page modeled after Waitlyst 2.0 with real-time Three.js PBR metallic/obsidian 3D sculptures, embedded 20s teaser modal, and zero-backend email capture.

## 1. Preview Locally

```bash
cd waitlist
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## 2. Connect Real Email Capture (60 Seconds, $0)

Edit `config.js`:

- **Formspree (fastest):** Create a free form at https://formspree.io, then set:
  ```js
  provider: "formspree",
  endpoint: "https://formspree.io/f/YOUR_FORM_ID",
  ```
- **Web3Forms (free, unlimited forms):** Get an access key at https://web3forms.com, then set:
  ```js
  provider: "web3forms",
  web3formsKey: "YOUR_ACCESS_KEY",
  ```
- Also update `links.instagram`, `links.youtube`, `links.tiktok`, and `links.linkedin` in `config.js` to your actual profile URLs.

## 3. Deploy Free in 1 Minute

Drag and drop the `waitlist/` folder directly onto:
- **Netlify Drop:** https://app.netlify.com/drop
- **Cloudflare Pages** (Direct Upload)
- **Vercel** (`npx vercel waitlist/`)
- Or **GitHub Pages** on a public landing-page repo.

> **Note on root `.gitignore`:** The private `LogicStage` repo ignores `*.png` and `*.mp4` at the root. When deploying `waitlist/` directly to Netlify/Cloudflare/Vercel, all files inside `waitlist/assets/` (`logicstage-icon.png`, `teaser.mp4`, fonts, Three.js) upload together seamlessly.

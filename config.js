/**
 * LogicStage Waitlist Configuration
 * ---------------------------------------------------------------------------
 * To start collecting real emails in 60 seconds with ZERO backend:
 *
 * Option A — Formspree (recommended, free tier):
 *   1. Create a free form at https://formspree.io
 *   2. Set provider: "formspree" and endpoint: "https://formspree.io/f/YOUR_ID"
 *
 * Option B — Web3Forms (free, unlimited forms):
 *   1. Get an access key at https://web3forms.com
 *   2. Set provider: "web3forms" and web3formsKey: "YOUR_ACCESS_KEY"
 *
 * Option C — Custom Webhook / Lemon Squeezy / Loops / Google Sheets Script:
 *   Set provider: "webhook" and endpoint: "https://your-webhook-url"
 */
window.LOGICSTAGE_CONFIG = {
  provider: "formspree", // "formspree" | "web3forms" | "webhook" | "demo"
  endpoint: "https://formspree.io/f/xaeoryab",
  web3formsKey: "", // optional alternative (Web3Forms)

  links: {
    instagram: "https://instagram.com",
    youtube: "https://www.youtube.com/@WuruCyber-f2d",
    tiktok: "https://tiktok.com",
    linkedin: "https://www.linkedin.com/in/chibuzor-uzowuru-6554a538b",
  },
};

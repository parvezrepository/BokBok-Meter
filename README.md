# বকবক মিটার (BokBok Meter)

A shareable, open-source, privacy-first, mobile-first web tool that turns your WhatsApp group chat export (`.txt`) into colorful **Adda Clay** Bangla & short-English award cards you can download as `1080×1350` PNGs and share with your friends.

> 🔗 **Live Demo**: [Coming Soon — Add your Cloudflare Pages link here](https://your-demo-link-here)

---

## 📸 Preview

![BokBok Meter Preview](./preview.png)

---

## 🔒 Privacy First (`তোমার chat server-এ যাবে না`)

- **100% Client-Side Processing**: Your WhatsApp `.txt` file is read and parsed entirely inside your browser. Chat messages and stats **never** leave your device.
- **Zero Backend, Zero Tracking**: No server, no database, no login, no analytics, and no AI API calls.
- **Works Offline**: Zero external CDNs or third-party font/script requests. Once the page loads, you can even disconnect from the internet and run BokBok Meter safely.

---

## ✨ Features & Supported Formats

- **Adda Clay Design & Illustrated Guide**:
  - Playful, tactile chat-bubble aesthetic with custom SVG clay props, the interactive **Adda** mascot, and an illustrated **4-step Android + iPhone WhatsApp Export & `.zip` Extract Guide** right on the home screen.
- **Android & iPhone WhatsApp Exports**:
  - Supports Android (`12/31/26, 11:45 PM - Name: message`) and iPhone (`[31/12/2026, 11:45:00 PM] Name: message`) exports, 12-hour and 24-hour timestamps, and automatic `DD/MM` vs `MM/DD` disambiguation.
  - Handles multi-line messages, skips system/deleted/call notices, and flags `<Media omitted>` / iOS media notices accurately.
- **Bangla, English & Banglish Intelligence**:
  - Computes per-member counts (`messageCount`, `wordCount`, `emojiCount`, `mediaCount`, `linkCount`, `nightCount` 00:00–04:59, `earlyBirdCount` 05:00–08:59, `questionCount`, `laughCount`, `medianReplySeconds`, streaks, gaps, and 9 topic counters) using Unicode-safe Bangla word boundaries and URL stripping.
- **28 Award Categories • 1 Card Per Member + Remix (`"নতুন কার্ড বানাও"`)**:
  - Every member in the group gets **1 personalized award card** per round from a 28-category library with gender-aware & stat-aware Bangla/English titles and roast lines.
  - Tap **`"নতুন কার্ড বানাও"`** anytime to remix each member into a fresh category, title, and roast line.
  - **Honesty Rule**: Computes strictly from data present in the `.txt` export—never invents read receipts or reactions, and keeps a single Media/Meme category.
- **Shareable Result Experience**:
  - Group Summary (total messages, members, date range, busiest day) + proportional Leaderboard.
  - **`"নাম লুকাও"` Toggle**: Replaces all member names with `Member 1`, `Member 2`, ... (and uses gender-neutral titles/lines) across cards, leaderboard, PNG exports, and share text.
  - **`1080×1350` PNG Download**: Renders crisp portrait award cards locally via `html-to-image`.
  - **Share Button**: Uses Web Share API (including PNG file sharing where supported) with automatic PNG download + clipboard fallback.
  - **Built-in Demo (`"Demo দেখো"`)**: Try instantly with a realistic 6-friend Bangla/English/Banglish sample chat.

---

## 🛠️ Tech Stack

- **Vite** + **React** + **TypeScript**
- **Tailwind CSS** (`@tailwindcss/vite`)
- **html-to-image** (client-side `1080×1350` PNG generation)

---

## 🚀 How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit & integration tests (Node built-in test runner)
npm test

# 4. Build for production
npm run build
```

---

## ☁️ Deploy on Cloudflare Pages

- **Framework preset**: `Vite`
- **Build command**: `npm run build`
- **Build output directory**: `dist`

---

## 📁 Project Structure

```text
src/
  lib/
    parser.ts       # WhatsApp .txt export parser
    stats.ts        # Per-member & group statistics engine
    awards.ts       # 28-category gendered/dynamic award library & remix engine
    sampleChat.ts   # Built-in 6-friend demo chat
  addaClay.tsx      # Adda Clay design tokens, primitives, mascot & SVG props/illustrations
  components.tsx    # HomeView, ExportGuideModal, ResultView, AwardCard, ExportCardNode, Leaderboard
  App.tsx           # State management, upload validation, PNG export & sharing
  index.css         # Tailwind CSS & Adda Clay theme tokens/animations
  main.tsx          # React entry point
tests/
  parser.test.ts
  stats-awards.test.ts
```

---

## 📄 License

Licensed under the [MIT License](./LICENSE).

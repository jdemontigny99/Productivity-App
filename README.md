# Focus — Productivity PWA

A clean, installable productivity suite that runs entirely in your browser. No build step. No server. No tracking. Just static files you can host anywhere — GitHub Pages, Netlify, Vercel, or your own machine.

## Features

- **Tasks** — priority levels, filters, AI goal breakdown
- **Schedule** — time-blocked planner with a live "now" indicator and AI schedule generation
- **Habits** — daily check-ins with streak tracking and AI insights
- **Notes** — write, search, and use AI to summarize / extract actions / expand any note
- **Meeting Timer** — agenda-driven countdown with overtime tracking and AI agenda generation
- **Offline-ready** — service worker caches the app shell so it works without a network
- **Light & dark mode** — automatic, follows your system preference
- **Installable** — add to home screen on iOS / Android / desktop for a native-app feel

All your data is stored locally in your browser — nothing is ever sent to a server (except direct calls to Anthropic's API when *you* trigger an AI feature, using *your* API key).

## Deploy to GitHub Pages

### 1. Create a new repository on GitHub

Make a new public repo, e.g. `focus-pwa`.

### 2. Upload these files to the root of the repo

```
focus-pwa/
├── index.html
├── app.js
├── styles.css
├── manifest.json
├── sw.js
├── icon-192.png
├── icon-512.png
├── icon-maskable-512.png
└── README.md
```

You can drag and drop them through the GitHub web UI, or push from a local clone:

```bash
git clone https://github.com/YOUR_USERNAME/focus-pwa.git
cd focus-pwa
# copy all files here
git add .
git commit -m "Initial commit"
git push
```

### 3. Enable GitHub Pages

1. In your repo, go to **Settings → Pages**
2. Under **Source**, select **Deploy from a branch**
3. Pick branch **`main`** and folder **`/ (root)`**
4. Click **Save**

After ~1 minute, your app will be live at:

```
https://YOUR_USERNAME.github.io/focus-pwa/
```

### 4. Install on your iPhone

1. Open the URL in **Safari** (must be Safari for PWA install on iOS)
2. Tap the **Share** button (the box with the arrow)
3. Scroll and tap **Add to Home Screen**
4. Confirm the name and tap **Add**

The app icon now lives on your home screen. Tap it and it opens fullscreen, with no Safari chrome — exactly like a native app.

### 5. (Optional) Add an Anthropic API key for AI features

On first launch, the onboarding screen asks for an API key. You can paste one in or skip and add it later from **Settings**. Get a key at:

> [https://console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)

The key is stored in `localStorage` on your device and sent only to `api.anthropic.com` when you tap an AI button. AI features cost a fraction of a cent per call (typically $0.001–$0.01).

If you don't add a key, all the non-AI features still work perfectly.

## Customize

- **App name / colors**: edit `manifest.json` and the `<meta name="theme-color">` tags in `index.html`
- **Icon**: replace `icon-192.png`, `icon-512.png`, and `icon-maskable-512.png` with your own (keep the same filenames and sizes)
- **Styles**: tweak the design tokens at the top of `styles.css`
- **Sections / features**: edit `app.js` — it's plain JS using Preact + htm via CDN, no build step needed

## Run locally

You need a static file server (the `file://` protocol won't register the service worker). Any of these work:

```bash
# Python 3
python3 -m http.server 8000

# Node.js (npx serve)
npx serve .

# PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`.

## Tech

- **Preact** (3 KB React-compatible) + **htm** (700 B JSX-like tagged template literals) — both via [esm.sh](https://esm.sh)
- Vanilla CSS with custom properties for theming
- Service worker for offline support
- localStorage for persistence
- No build step, no bundler, no npm install

## License

MIT — do whatever you want with it.

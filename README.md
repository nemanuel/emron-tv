# Emron TV

A simple, installable web app for watching free TV channels from around the world.
Pick a language, narrow it down by country or category if you like, and keep a list of favorites.
You never have to enter a playlist or feed URL.

**Open it:** https://tv.emron.app

## Features

- **Channels by language:** Arabic, English, French, German, Spanish and Turkish channels, filtered by
  country, category and a search box, shown as tiles or as a list.
- **Favorites:** star a channel to keep it, grouped by language and country.
- **Installs as an app** (PWA) on Windows, macOS, Linux, Android, iPhone and iPad. The first visit offers
  "Install app" in browsers that can install it, and Settings keeps an Install button. On iPhone and iPad
  the app explains Share → Add to Home Screen. After an update, the app offers to reload into the new version.
- **Seven interface languages:** English, Arabic (right to left), German, Spanish, French, Swedish and
  Turkish. The app starts in your browser's language and can be switched in Settings.
- **Light, dark or system appearance**, chosen in Settings.
- **AirPlay:** on Safari (iPhone, iPad, Mac) you can AirPlay to an Apple TV from the video player.
- **Private:** favorites and settings stay in the browser on your device; there is no account and no tracking.

Channels come from the community-maintained [iptv-org](https://github.com/iptv-org/iptv) lists.

## How it works

`scripts/build-catalog.mjs` downloads the [iptv-org API](https://github.com/iptv-org/api) data, removes closed,
NSFW and blocklisted channels, and writes one small JSON file per language to `public/catalog/`.
With `--check` it also tests every stream and keeps only those a browser can play
(https with CORS; HLS streams without CORS are kept for Safari/iOS, which play them natively).

A GitHub Action rebuilds the catalog every day and deploys the app to GitHub Pages, served at
https://tv.emron.app.

Built with Angular and Angular Material (Material 3), with ngx-translate for the interface languages and
hls.js for playback.

## Development

```bash
npm install
npm run catalog      # Arabic, German, English, French, Spanish, Turkish, with stream check (a few minutes)
npm start            # http://localhost:4200
```

`npm run catalog:all` builds every language (slow: it tests thousands of streams).
`node scripts/build-catalog.mjs --langs ara,eng` builds chosen languages without the stream check.
To remove a channel on request, add `{ "channel": "<iptv-org channel id>", "reason": "..." }` to `scripts/removed-channels.json`; it is left out from the next build.
`node scripts/make-icon.mjs` redraws the app icon SVGs in `public/icons/`; the PNGs and `favicon.ico` are rendered from them.
`node scripts/make-ui-icons.mjs` bundles the Material Symbols icons the interface uses into `src/app/core/ui-icons.ts`.

The service worker (offline start, install, updates) only runs in production builds: `npm run build`.

### Translations

The interface texts are in `public/i18n/<language>.js` (JSON, despite the extension), one file per language.
Open `emron-tv.babel` in [BabelEdit](https://www.codeandweb.com/babeledit) to edit them side by side, or edit
the files directly and keep the same keys in every language.

## Legal

This app does not host, store or relay any video. It only links to streams that iptv-org lists as publicly
available, and plays them directly from their source in your browser. Whether a stream may be watched where
you are is up to its broadcaster and your local law. To have a channel removed, ask
[iptv-org](https://github.com/iptv-org/iptv) to remove it from their lists.

## License

[MIT](LICENSE) © nemanuel. Channel data: iptv-org, released into the public domain.

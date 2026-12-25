# Genki Garden — Lesson 6–10

Static flashcard and quiz website for Japanese beginners. All paths are relative; no build tools, backend, SSR, or external dependencies.

## Vocabulary scope

130 *originally curated practice entries* (26 per lesson), inspired by beginner topics in GENKI I 3rd edition. **This is not an official, exhaustive transcription of the textbook vocabulary lists.** Data fields include `lesson`, `word`, `kana`, `romaji`, `th`, `en`, `pos`, `example`, `exampleTh`.

`data/genki1-l6-l10.js` is loaded directly for reliable `file://` use. The same entries are provided as editable `data/genki1-l6-l10.json` for data exchange. When editing entries, keep both files in sync.

## Run

Double-click `index.html`, or run a local static web server. Speech requires browser/device speech-synthesis support and may be unavailable on some devices.

## GitHub Pages

1. Create a new public GitHub repository (e.g. `genki-garden`).
2. In this folder run:

```bash
git init
git add .
git commit -m "Initial Genki Garden site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/genki-garden.git
git push -u origin main
```

3. Repository > Settings > Pages > Build and deployment > **Deploy from a branch**, branch **main**, folder **/(root)** > Save.
4. Open `https://YOUR_USERNAME.github.io/genki-garden/` after GitHub finishes deploying.

Stored progress lives in `localStorage` (`genki-garden-l6-l10-progress-v1`), per browser/origin. No cloud syncing.

## Keyboard

Left/right arrows navigate; Space flips; 1 = review; 2 = known; F = furigana; Q = quiz mode. The app ignores these shortcuts when typing in fields.

# Sunny landing page

Static Vite + React + Tailwind CSS 4 site for [Sunny CLI](https://github.com/amanyxdev/Sunny-cli). It uses locally hosted JetBrains Mono fonts and a monochrome terminal design.

## Run locally

Use Node.js 24 or later and npm.

```sh
cd web
npm install
npm run dev
```

Open the local URL Vite prints. To test on a phone connected to the same Wi-Fi, use `npm run dev -- --host 0.0.0.0` and open your computer's LAN address with the printed port.

```sh
npm run build
npm run preview
```

Vite writes the static output to `dist/`.

## Change the content

- `src/project.js` holds the project name, executable, GitHub URL, author, license label, install/build commands and demo switch.
- `src/main.jsx` holds the hero, steps, features, keybindings, and section copy. Update the wordmark and visible mentions of Sunny if the project is renamed.
- `src/styles.css` holds the colors, typography, spacing, breakpoints and animations. Tailwind is compiled by PostCSS, with custom CSS for the terminal design.
- `index.html` contains the SEO and social sharing metadata. Update the title, descriptions, and absolute social image URLs if the domain changes.
- `public/og.png` is the 1200 × 630 monochrome social preview. Replace it with your final artwork.

The CLI source currently has no declared license file. Change the license label to the actual license once one is published.

## Replace the demonstration video

The framed demo area plays the combined installation and file transfer recording.

1. Replace `web/public/demo.mp4` and the representative poster at `web/public/demo-poster.jpg`. Update the `.video-space` aspect ratio in `src/styles.css` if the recording dimensions change.
2. Keep `demoEnabled: true` in `src/project.js`.
3. Rebuild the site. The video loads near the viewport, plays muted inline, and loops. Controls allow viewers to pause. Reduced-motion users get manual playback.

## Deploy to GitHub Pages

Place `web/`, `docs/CHANGES_landing_page.md`, and `.github/workflows/pages.yml` in the Sunny CLI repository root. In GitHub repository settings, open **Pages** and select **GitHub Actions** as the source. Push to `main` or run the workflow manually. The workflow uses the Pages configuration's base path, builds the site, and deploys `web/dist/`.

For the current project URL the result should be `https://amanyxdev.github.io/Sunny-cli/`. To test the nested base locally:

```sh
VITE_BASE_PATH=/Sunny-cli/ npm run build
npm run preview
```

Open the URL with `/Sunny-cli/` appended. For a root domain, the default build uses `/`.

## Font license

JetBrains Mono is distributed under the SIL Open Font License. The license is included at `public/fonts/OFL.txt`.

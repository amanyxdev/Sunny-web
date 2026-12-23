# Sunny landing page changes

## 1. Summary

Added a single-page landing site for Sunny, the Go terminal file-sharing application. The site introduces the file transfer flow, provides installation commands, documents the major features and shortcuts, and links to GitHub. It uses a black-and-white terminal aesthetic with locally hosted JetBrains Mono. The demo is an empty framed area until the real recording is available.

The working directory was empty, so project details were read from the neighboring Sunny CLI source at `file-sharing/`. The Go project itself was only read.

## 2. Files created

| File | Purpose |
| --- | --- |
| `web/package.json` | Defines the npm commands and dependencies. |
| `web/package-lock.json` | Pins the dependency versions for reproducible installs. |
| `web/.gitignore` | Excludes npm dependencies and generated output. |
| `web/vite.config.js` | Configures React and the deployment base path. |
| `web/postcss.config.js` | Compiles Tailwind CSS. |
| `web/index.html` | HTML entry point, page metadata and React mount. |
| `web/src/project.js` | Project information, commands and the demo switch. |
| `web/src/main.jsx` | Page sections, icons, copy controls, video and navigation. |
| `web/src/styles.css` | Design tokens, responsive layouts, typography and motion. |
| `web/public/favicon.svg` | Terminal-prompt favicon. |
| `web/public/og.png` | Placeholder social sharing image. |
| `web/public/demo-poster.svg` | Blank video poster. |
| `web/public/fonts/JetBrainsMono-Regular.woff2` | Regular locally hosted font. |
| `web/public/fonts/JetBrainsMono-Bold.woff2` | Bold locally hosted font. |
| `web/public/fonts/OFL.txt` | Font license. |
| `web/README.md` | Local development, content editing, video and deployment instructions. |
| `.github/workflows/pages.yml` | Builds and deploys the website to GitHub Pages. |
| `docs/CHANGES_landing_page.md` | This student-friendly implementation record. |

## 3. What was done, step by step

1. Read the frontend-design skill and selected a minimal terminal-style design. Used black, off-white, gray, thin borders and large monospace typography.
2. Defined shared colors, widths and spacing as CSS variables and added local fonts.
3. Built the sticky navigation and hero. The hero contains the main installation command and two useful actions.
4. Added the terminal window and reserved its video area, using an aspect ratio so the page does not jump when a video is added.
5. Built the four-step instructions, bordered feature grid, explanation of the local server, and keybindings table.
6. Added the final install section, build-from-source instructions, package manager availability and footer.
7. Added the copy interaction, cursor animation, typing reveal and scroll transitions.
8. Added responsive breakpoints, accessible controls, focus styles, SEO, social metadata, favicon and the Pages workflow.
9. Built the production site with both the default and GitHub Pages base paths.

## 4. Key code explained

### Copy button

The reusable `CommandBox` component receives a command as text. Clicking its button calls `navigator.clipboard.writeText(command)`. The React state changes the button label to “Copied” and a timer clears it after two seconds. If the clipboard is unavailable, the component selects the command so the visitor can copy it manually. A screen-reader status element announces the outcome. The timer is cleaned up when the component unmounts.

### Typing and cursor animation

The `typed-label` CSS class reveals the short hero label in discrete steps with `clip-path`. The cursor uses a repeating CSS keyframe that switches its opacity. The content is already present in the HTML tree, so the effect does not require a JavaScript typing loop.

### Scroll animations

An `IntersectionObserver` watches the content sections. Sections below the initial viewport receive a class that gives them a slight upward offset and zero opacity. As a section comes into view, the observer adds `revealed`, and CSS transitions it into position. The observer then stops watching that section. Reduced-motion preferences disable the animation, and browsers without the observer still see the full content.

### Future video

The Demo component checks the `demoEnabled` switch. When enabled, an intersection observer mounts the video near the viewport. The browser can choose the WebM or MP4 source, and the poster reserves the display. Video controls provide pause and manual playback. While the switch is false, there is no video request.

## 5. Problems hit and fixes

- The current workspace contained no project source or populated Git repository. The neighboring Sunny CLI README, installer and Git remote provided the actual name, URL, commands and keyboard shortcuts.
- The installer builds from source and requires Go and curl. The site states those installation requirements and describes the compiled binary as having no runtime dependencies.
- No project license was found in the source. The footer uses “License pending” until the author selects a license.
- The npm registry could not be reached from the sandbox. The dependency lockfile was resolved using locally available package metadata, and matching installed packages were recovered for the local production build. After recovering the packages, npm install --offline and the production builds succeeded. A clean npm install from the registry remains to be verified on a connected machine.
- The sandbox denied binding a local server port and blocked Chrome's socket initialization. Both production builds succeeded, including the Pages base path; visual browser checks and Lighthouse scoring remain to be done outside this sandbox.

## 6. How to test

### Desktop

Run `cd web && npm install && npm run dev`. Open the printed URL, check the layout at 1440 and 1024 pixels, and click the navigation links. Copy both install commands and the build command, then confirm the feedback resets after two seconds. Tab through the links and buttons and check that focus is visible. Open the GitHub links and confirm they open in a separate tab.

### Phone

Use the local network instructions in `web/README.md`, or open device emulation at 390 and 320 pixels. Check there is no horizontal page scroll, the menu opens and closes, the steps and features stack correctly, and the install command wraps. Enable reduced motion and check that animation stops.

### Slow connection

Run the production build and preview it. In browser DevTools, disable cache and choose a slow network profile. Refresh and check that text remains readable while the fonts load, the layout stays stable, and the empty video area causes no requests. Run Lighthouse for Performance, Accessibility and SEO. Once the video is added, verify that it is requested only near its viewport and check autoplay and manual playback.

## 7. Limitations and next ideas

- Add the real demo recording and poster, then enable video playback in the project configuration.
- Confirm and publish the CLI's license.
- Arch AUR and npm installation are marked as coming soon.
- The site uses static output and has no backend. The transfer operation still happens inside Sunny itself.
- Verify Lighthouse scores, actual desktop and phone rendering, and the deployed URL once the site is pushed to GitHub and Pages is enabled.

## 8. Rotating dotted computer in the hero

The hero now has a decorative 3D retro desktop on the right, with the introduction, install command and buttons on the left. On smaller screens, the computer moves below the text and controls. The `DottedPC` component loads its renderer after the illustration enters the viewport and the browser has time to load it. A local PNG of the same design is visible while Three.js loads, or if WebGL is unavailable.

- **Surface sampling.** `pcModel.js` describes the monitor, screen, desktop case, floppy drive, keyboard deck and individual keys as rounded shapes. `MeshSurfaceSampler` chooses random positions across their surfaces, weighting each mesh by surface area. The desktop uses 34,000 points and the mobile version uses 10,000. Each point also stores its surface normal (the direction its surface faces), a reflectance value, a random seed and a scattered starting position.
- **Normal-based shading.** The vertex shader compares each normal with a fixed light direction using a dot product. Surfaces facing the light retain more points, with brighter and slightly larger dots. Shadowed surfaces retain fewer, dimmer points. The screen and recessed details have lower reflectance. Hidden surfaces are removed using a depth-only pass of the original model.
- **The shader.** Three.js renders the samples using `THREE.Points` and a custom `ShaderMaterial`. The vertex shader sets each dot's position, size and opacity; the fragment shader gives it a soft round edge in white. Points farther away appear smaller. A 1.5-second intro moves the dots from scattered positions into the computer's shape.
- **Mouse repel and rotation.** The computer slowly rotates around its vertical axis. Pointer movement adds smooth tilt, and the shader projects each dot into screen space to compare it with the pointer position. Dots close to the pointer move away slightly. The pointer position and effect strength ease over time so the dots return smoothly when the pointer leaves. Touch users can drag horizontally to rotate.
- **Performance.** The renderer is lazy-loaded and its device pixel ratio is capped at 2. Rendering pauses when the illustration leaves the viewport or the tab is hidden, and resumes when visible. Reduced-motion users get a static render. The decorative visual is hidden from assistive technology and occupies its own layout area.
- **Configuration.** Pass `pointCount`, `mobilePointCount`, `rotationSpeed` (radians per second) or `dotSize` to `DottedPC` to tune the visual. Set `pcModelPath` in `src/project.js` to a future GLB URL (passed through the optional `modelPath` prop); the loader normalizes the asset and samples its mesh surfaces. If loading fails, the procedural PC is used.

Three.js is pinned in `package.json`. A normal dependency install bundles it locally into the lazy renderer chunk. If a preview is built before installing the new dependency, Vite uses the same pinned version from esm.sh; if that is unavailable, the local poster remains visible.

After installing dependencies, run `npm run build` and preview the result. Check the intro, mouse repel, touch drag, reduced-motion setting, off-screen pause and WebGL fallback on a real browser. Use Lighthouse to measure the production page.

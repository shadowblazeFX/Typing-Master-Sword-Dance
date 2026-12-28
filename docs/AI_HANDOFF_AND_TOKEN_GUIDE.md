# Typing Master: Sword Dance — AI Handoff & Token Guide

> **Repository:** https://github.com/shadowblazeFX/Typing-Master-Sword-Dance
> **Security Rule:** Never commit API keys, GitHub tokens, or signing keystores into this repository. Use GitHub Actions Secrets or AI Studio's built-in GitHub sync.

---

## Section 1 [LOCKED — DO NOT EDIT/DELETE]

### 1.1 Permanent App Rules
1. **Landscape-First Phone Split**:
   - **Upper 2/3 (`flex-[2]`)**: Real-time 2D sword combat canvas featuring our swordsman fighting soldier squads and boss monsters.
   - **Lower 1/3 (`flex-[1]`)**: High-contrast typing zone displaying target alphabets/words at **`1cm` default height** (`font-size: 1cm`, user-adjustable `0.6cm–1.4cm`).
2. **Strict 2-Button Top Corners**: During active gameplay, **only 2 buttons** sit in the top corners (`Top-Left`: Menu/Drawer, `Top-Right`: Pause). Never clutter the battle screen with extra top buttons or toolbar strips.
3. **100+ Distinct Moves & Attacks**: Maintain at least 100 unique, named sword techniques with distinct choreography and canvas VFX patterns (currently **108 moves** across 6 disciplines).
4. **Fast, Clean & Modular**: Keep dependencies minimal. Avoid bloat, unused packages, or duplicate logic. Keep game simulation inside `src/game/` and UI shells inside `src/components/`.
5. **Local Persistence**: Persist stats, weak keys, lesson mastery, unlocked moves, and user preferences (`fontSizeCm`, `soundEnabled`, `touchKeypad`, `stageId`) in `localStorage`.
6. **Zero-Broken-Image & Accessibility**: Always guard generated imagery with CSS gradient fallbacks, maintain high WCAG contrast on the `1cm` typing letters, respect `prefers-reduced-motion`, and keep touch targets `>= 44px`.
7. **Secrets Hygiene**: Never hardcode or write Personal Access Tokens, API keys, or secrets in source files, docs, or commits.

### 1.2 Saved Future Ideas & Backlog
- Custom word list import (paste personal study text / code snippets for Train mode).
- Boss-specific parry counter prompts with slow-motion ring indicator.
- Local two-player pass-and-play or split-time speed challenge.
- Additional weapon skins (Twin Wakizashi, Odachi, Spirit Blade) unlocked via Move Codex mastery.
- Signed release APK keystore configuration via GitHub Actions Secrets (`ANDROID_KEYSTORE_BASE64`).
- Optional haptic vibration (`navigator.vibrate`) toggles for Android WebView/Capacitor.
- Leaderboards / cloud sync (only if user explicitly requests accounts/multiplayer later).

### 1.3 Release Steps (Web + Android APK v1)
1. **Verify Web Build**: Run `npm run lint` and `npm run build` locally (or via AI Studio build check).
2. **Update Handoff Doc**: Refresh Sections 2 & 3 of this file (never alter Section 1).
3. **Push to GitHub**: Sync repository to `https://github.com/shadowblazeFX/Typing-Master-Sword-Dance` using the AI Studio GitHub panel or local git with a short-lived credential helper.
4. **Build & Release APK v1**:
   - Push a tag `git tag v1.0.0 && git push origin v1.0.0`, **or** trigger **Actions -> Build & Release Android APK v1 -> Run workflow** in GitHub.
   - GitHub Actions runs `.github/workflows/release-apk-v1.yml`, compiles the Vite bundle, initializes Capacitor Android with `sensorLandscape` orientation, runs `./gradlew assembleDebug`, and attaches `TypingMaster-SwordDance-v1.apk` to the GitHub Release and workflow artifacts.
5. **Cleanup**: Remove any temporary `/tmp` build scratch files after local builds.

### 1.4 Low-Token Workflow Rules
- **Start of a new chat**: Read ONLY Section 2 of this file first, then open ONLY the specific source files relevant to the requested change.
- **Avoid full-repo scans**: Use the File Map in Section 2 to jump directly to the owning module.
- **End of every milestone**: Update Sections 2 & 3 only (keep entries concise), never edit Section 1, verify build, and note release status.

---

## Section 2 [AUTO-UPDATE]

- **Current Version**: `v1.7.0` (UnrealBloom Post-Processing + Painted VFX Engine + Dynamic Combat Juice + APK Release)
- **Target Release Link**: `https://github.com/shadowblazeFX/Typing-Master-Sword-Dance/releases/tag/v1.7.0`
- **APK Workflow**: `.github/workflows/release-apk-v1.yml` (generates `TypingMaster-SwordDance-v1.7.0.apk`)

### File Map (Read ONLY Needed Files)
- `index.html` — Entry HTML, mobile landscape viewport, fonts (`Cinzel`, `Plus Jakarta Sans`, `JetBrains Mono`), manifest link.
- `metadata.json` — App name and description.
- `src/index.css` — Tailwind v4 import, font utilities, shake/callout animations, safe-area padding.
- `src/main.tsx` — React mount + service worker registration.
- `src/App.tsx` — Game state machine (`TITLE | PLAYING | PAUSED | SUMMARY`), strictly 2 top-corner buttons, continuous Monkeytype stream & word-break move triggers.
- `src/game/types.ts` — Shared TypeScript interfaces for modes, moves, enemies, arena state, particles, and persisted profile.
- `src/game/moves.ts` — **120 distinct sword moves** (including Rare Mythic Arts) across 6 styles with 22 VFX patterns & shuffled deck.
- `src/game/achievements.ts` — 9 persistent achievements (Untouchable, Flawless Slayer boss clear, Campaign Ghost, Steel Precision, Parry Legend, etc.).
- `src/game/enemies.ts` — 6 Soldier archetypes, 6 Boss Monsters, and 4 painterly arena stage definitions.
- `src/game/fighter3d.ts` — **Three.js Shadow Knight Obsidian Silhouette Fighters**: pitch-black armor with custom GLSL Fresnel rim-glow shells, blazing slit eyes + lens flares, angular spiked pauldrons, pointed winged knight helm, 7-segment crimson streaming scarf, oversized neon-edged greatsword/demon weapons, towering horned demonic bosses with arcane sigil halos, 15 dynamic poses, and wide 3D blade-ribbon trails.
- `src/game/vfx3d.ts` — **Procedural Painted VFX Engine**: wispy energy slash textures, shockwave rings, 4-point anime star flares, spinning arcane floor rune sigils, jagged zigzag sky lightning bolts, sculpted ghost dash silhouettes, keystroke quick-slashes, and crimson parry telegraph flashes.
- `src/game/arena3d.ts` — **Three.js Harmonia Gothic Dark-Fantasy Parallax Arena**: 3-stop luminous backlit mist sky dome, massive Moon/Blood Eclipse, jagged castle skyline, ruined pointed gothic cathedral arches, gnarled dead trees, tilted gravestones & soul braziers, drifting ground mist bands, wet reflective obsidian stone floor, and instanced weather.
- `src/game/wordBank.ts` — **3,400 unique real English words** ordered by frequency for clean drills & offline sentence flow.
- `src/game/sentenceEngine.ts` — Live internet sentence prefetch queue (`dummyjson.com/quotes/random` + Wikipedia random summary) with seamless 3,400-word offline fallback.
- `src/game/drills.ts` — Multi-word line generators & finger guide for Learn (5 lessons), Train (4 drills), Campaign, Boss Rush, Endless, and Zen Dance.
- `src/game/audio.ts` — Synthesized Web Audio API foley (slashes, steel clashes, thunder, chimes, parries, boss roars).
- `src/game/storage.ts` — `localStorage` persistence for stats, weak keys, unlocked moves, lesson mastery, and `1cm` font preference.
- `src/components/ArenaCanvas.tsx` — Isolated Three.js WebGL host with `RoomEnvironment` PBR reflections, 3-point + dramatic rim lighting, software-WebGL guard (`isSoftwareGl` + `afterDraw`), **1-vs-Many Journey squad waves** (3 enemies or Boss + 2 Guards), AoE cleave, Tekken tracking camera, instanced spark pool, and 3D->2D projected `! COUNTER` & damage popups.
- `src/components/TypingDeck.tsx` — Lower 1/3 single-line 2× tall horizontal scrolling typing bar (`1cm` default font height), amber caret, native mobile keyboard input, optional built-in Touch Keypad.
- `src/components/MenuDrawer.tsx` — Top-Left Menu drawer: Modes, Learn Lessons, Font Size (`0.6cm–1.4cm`), Audio, Touch Keypad, Stage, 120-Move Codex (with live preview strike), Achievements, Stats & Weak Keys.
- `src/components/TitleOverlay.tsx` — Atmospheric start screen over live animated arena.
- `src/components/PauseModal.tsx` — Top-Right Pause overlay with quick resume, restart, font size, sound, and mode switch.
- `src/components/EndModal.tsx` — Victory/Defeat summary with WPM, accuracy, combo, damage, and replay controls.
- `public/manifest.webmanifest` — Landscape PWA manifest.
- `public/sw.js` — Offline service worker cache.
- `capacitor.config.json` — Android Capacitor packaging config.
- `.github/workflows/release-apk-v1.yml` — Automated Android APK release workflow.
- `src/assets/images/` — 4 stage backgrounds + 1 sword crest (unused static character JPGs removed in `v1.3.0`).

---

## Section 3 [AUTO-UPDATE]

### Chat Summary & Milestone Log
- **2026-12-28 — v1.0.0 Initial Release Build**:
  - Built **Typing Master: Sword Dance** from scratch for phone landscape play (upper 2/3 live combat arena + lower 1/3 `1cm` default typing zone).
  - Enforced strictly **2 buttons at the top corners** (Top-Left Menu, Top-Right Pause).
  - Implemented **108 distinct named sword moves & attacks** across 6 disciplines with 18 unique procedural canvas VFX patterns, 8 motion choreographies, hitstop, afterimages, screen shake, and synthesized Web Audio foley.
  - Built **6 modes**: Learn (5 finger-guided lessons), Train (Letters, Bigrams, Words, Weak-Key Focus), Campaign (Soldier squads -> Boss Monsters), Boss Rush, Endless, and Zen Dance.
  - Generated 4 painterly fighting game stages and 1 sword crest icon.
  - Added PWA manifest/service worker, Capacitor config, and `.github/workflows/release-apk-v1.yml` for automated Android APK v1 release.
  - Security note: Do not commit or store Personal Access Tokens in repo files; use GitHub panel sync / Actions Secrets.
- **2026-12-28 — APK v1 Workflow Hardening & Release Prep**:
  - Updated `.github/workflows/release-apk-v1.yml` for Node 22, Java 21, Capacitor 7, explicit `ANDROID_HOME`, and `npm install --legacy-peer-deps` (repo uses `bun.lock`, no `package-lock.json`).
  - Set `package.json` name to `typing-master-sword-dance` and version to `1.0.0`.
- **2026-12-28 — v1.1.0 Painted PC-Game Characters + Monkeytype Lines + 3,400 Words**:
  - Replaced procedural stick/vector figures with 6 generated PC-game painted character sprites (`char_hero_ronin`, `char_soldier_ashigaru`, `char_soldier_spearman`, `char_boss_oni`, `char_boss_kitsune`, `char_boss_shogun`) keyed cleanly at runtime via `src/game/sprites.ts` (despill, tight floor trim, white hit-flash, colored archetype variants).
  - Upgraded `TypingDeck` to a Monkeytype-style multi-line scrolling paragraph viewer with vertical amber caret while preserving the `1cm` default letter height.
  - Added `src/game/wordBank.ts` (3,400 unique real English words) and `src/game/sentenceEngine.ts` (live internet quote/Wikipedia prefetch queue with seamless local fallback).
  - Every keystroke slashes and every word break triggers one of the 120 named sword moves.
- **2026-12-28 — v1.1.0 Combat Overhaul & APK Release**:
  - Expanded sword catalog to **120 distinct moves** (`6 styles × 20`) with a non-repeating shuffled deck so every word feels fresh from the first strike.
  - Upgraded canvas renderer to **22 cinematic VFX patterns** (added `dimension_cut`, `twin_dragon`, `chain_lightning`, `blade_rain`), tapered ink-brush crescents, impact star flares, speed lines, keystroke slash ribbons, and dynamic camera zoom punch.
  - Updated APK workflow to dynamically name release APK artifacts by tag (`TypingMaster-SwordDance-v1.1.0.apk`).
- **2026-12-28 — v1.2.0 True-Contact Fighting Overhaul + Single-Line 2x Bar + Achievements**:
  - Fixed melee gap bug: hero now closes directly into clash range / slices cleanly through enemies with real knockback, dust puffs, and white hit-flashes.
  - Added randomized multi-type quick slashes (`blade`, `arc`, `cross`, `thrust`) at varied angles on every keystroke.
  - Upgraded enemy combat to full fighting-game cycles (`approach -> footwork -> ! COUNTER telegraph -> lunge/leap_slam/spin_slash/wave attack with crimson VFX -> recover`), parry counter-hits (`+45% DMG` & stagger), and hero pushback.
  - Added Flawless Word Special moves, 3x flawless-streak **Rare Mythic Arts**, and 9 persisted **Achievements** (`src/game/achievements.ts`) including zero-damage Boss & Campaign clears with toast alerts.
  - Redesigned `TypingDeck` into a **single-line 2x-tall horizontal scrolling bar** (never wraps to 2 lines).
  - Fixed Codex preview bug on Title screen and guarded async wave timers with `sessionIdRef`.
- **2026-12-28 — v1.3.0 Shadow Fight Articulated Skeletal Fighters**:
  - Replaced flat static character JPG cutouts with **fully articulated skeletal martial-arts fighters** (`src/game/fighterRig.ts`) for hero, soldiers, and bosses.
  - Added 14 fluid martial-arts poses, coiled `snapRigForStrike` windups, auto-grounded foot placement, real-time cloth scarf/cape physics, rim-lit armor silhouettes, glowing eye slashes, shoulder pauldrons, 5 animated Kitsune spirit tails, and pose-matched dash afterimages.
  - Attached **live world-space blade-tip motion-blur ribbon trails** directly to swinging katanas, odachis, spears, hammers, and fans (with bright white leading razor edge).
  - Tuned melee clash spacing (`~112 * heroScale`) so the **extended blade edge and tip** cleanly slice through enemy torsos instead of bumping with the sword hilt.
  - Removed unused `src/game/sprites.ts` and 6 static `char_*.jpg` files to keep the bundle fast and lean.
- **2026-12-28 — v1.4.0 Three.js 3D Armored Fighters + 1-vs-Many Journey + APK Release**:
  - Replaced stick-like 2D canvas lines with **full 3D PBR sculpted samurai & boss fighters** (`src/game/fighter3d.ts`, powered by Three.js + `RoomEnvironment` studio metallic reflections + 3-point & rim lighting).
  - Built **outdoor 3D Journey Arena** (`src/game/arena3d.ts`) with procedural stone bridge textures, sky dome shader, vermilion Torii gates, glowing Tōrō lanterns, instanced weather particles, and 3D slash/lightning/nova VFX.
  - Upgraded wave combat to **true 1-vs-Many Journey** squads (3 enemies or Boss + 2 Royal Guards pacing in 3D depth), AoE cleave damage, dramatic KO knockouts, scrolling courtyard progression, and Tekken-style tracking camera.
  - Removed obsolete 2D files (`fighterRig.ts`, `renderer.ts`) and stripped `backdrop-blur` over WebGL for silky mobile APK performance; tagged & released `v1.4.0` APK.
- **2026-12-28 — v1.5.0 Shadow Knight Dark-Fantasy Edition & APK Release**:
  - Upgraded 3D fighters to iconic **Shadow Knight** aesthetics: forged lamellar armor grain texture, glowing eye & chest rune cores, 5-segment tattered cape, weapon energy aura sheath, additive blade-tip bloom sprites, and rotating demonic spirit halos behind bosses.
  - Added **massive glowing Moon/Blood Moon** with volumetric halo, **diagonal god-ray light shafts**, lantern bloom sprites, and glowing courtyard rune ring in `src/game/arena3d.ts`.
  - Expanded normal waves to **1-vs-4 shadow warrior hordes** with escalating combo blade-aura colors (`gold -> cyan -> amber -> crimson`); tagged & released `v1.5.0` APK.
- **2026-12-28 — v1.6.0 True Shadow Knight Play Store Silhouette & Gothic Parallax Overhaul**:
  - Re-engineered `src/game/fighter3d.ts` after checking Play Store *Shadow Knight* art direction: pitch-black obsidian silhouettes with custom GLSL Fresnel rim-glow halos, sharp blazing cyan/crimson slit eyes, angular spiked pauldrons, pointed winged dark-knight helm (removed straw hat), 7-segment billowing crimson scarf, oversized glowing-edge greatsword, and towering horned demonic bosses (`1.66x` scale) with wing spines and arcane sigil halos.
  - Replaced Torii/dojo staging in `src/game/arena3d.ts` with Harmonia dark-fantasy gothic parallax: 3-stop luminous backlit mist horizon (cyan-teal, blood crimson, cobalt-violet, amethyst), massive glowing Moon/Eclipse, jagged distant castle spires, ruined gothic cathedral arches, gnarled dead trees, tilted gravestones/braziers, drifting ground mist bands, and wet obsidian flagstone floor.
  - Upgraded VFX to custom tapered **crescent sword-wave** geometry, obsidian ground-shatter spikes, blazing center hit flares, and translucent **dash ghost afterimages** (`kind: 'ghost'`); lowered `RoomEnvironment` reflection intensity (`0.24`) so silhouettes remain razor-crisp; tagged & released `v1.6.0` APK.
- **2026-12-28 — v1.7.0 UnrealBloom Post-Processing & AAA Painted VFX Engine**:
  - Added real GPU **`EffectComposer` + `RenderPass` + `UnrealBloomPass` + `OutputPass`** (`strength: 0.78, radius: 0.52, threshold: 0.62`, auto-fallback on software WebGL) in `src/components/ArenaCanvas.tsx`.
  - Created dedicated `src/game/vfx3d.ts` with procedural painted energy-streak slash textures, shockwave rings, 4-point anime starburst hit flares, spinning arcane floor rune sigils, jagged zigzag sky lightning bolts, sculpted ghost dash silhouettes, keystroke quick-slashes on every typed letter, and crimson parry telegraph flashes.
  - Added dynamic decaying **clash `PointLight` flash** illuminating wet obsidian puddles (`roughness: 0.24, metalness: 0.62`), GPU-instanced bouncing rock debris shards, continuous drifting blade energy embers, and radial anime speed-line impact vignette overlays; tagged & released `v1.7.0` APK.


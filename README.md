# Lights Themes for Callback 8020

Standalone Sailfish OS theme picker app, **data-only JSON** theme pack, and browser theme previewer for **[Callback Lights](https://github.com/hozemigel/callback-lights)**.

Themes are **100% pure JSON data** (zero executable code), safe to share and drop into `android_storage`, and update completely outside of the Lights release cycle.

## Included Themes

### Phase 1 — Color-Palette Themes (Dots)
Work on both **Phase 1** (colors-only PR) and **Phase 2** Lights:
- **Dots** (built-in default)
- **Phosphor Green** (`themes/phosphor-green.json`) — P1 green CRT phosphor palette
- **Amber CRT** (`themes/amber-crt.json`) — warm P3 amber monochrome terminal palette
- **Night Red** (`themes/night-red.json`) — low-glare darkroom red palette
- **Game Boy Olive** (`themes/gameboy-olive.json`) — authentic 4-shade DMG-01 olive LCD palette
- **Colodore Blue** (`themes/colodore-blue.json`) — Commodore 64 VIC-II blue palette on Dots
- **Stealth Mono** (`themes/stealth-mono.json`) — grid-less pure black with ice-white dots
- **PR #6 Colorways** (adapted from [PR #6](https://github.com/hozemigel/callback-lights/pull/6) by `mechanical-dance`):
  - **Ambience Violet** (`themes/ambience.json`) — monochrome electric violet palette
  - **Aquamarine** (`themes/aquamarine.json`) — Y2K seafoam and electric turquoise palette
  - **Bubblegum** (`themes/bubblegum.json`) — hot-pink, lavender, lemon, and mint candy palette
  - **Ice Cream** (`themes/icecream.json`) — pastel sherbet sky blue, peach, mint, and lavender
  - **Nu-Metal** (`themes/numetal.json`) — crimson clock, silver-white text, steel grey, and olive
  - **Skater** (`themes/skater.json`) — burnt orange clock, sandy tan text, sage green, and gold
  - **Strawberry Shortcake** (`themes/strawberry.json`) — strawberry pink, blush, peach, buttercream, and mint
  - **Tangerine Dream** (`themes/tangerine.json`) — warm citrus tangerine, sunny yellow, and electric lime

### Phase 2 — Rich Declarative JSON Themes
Add custom `frame`, `typography`, and `elements` (and gracefully apply their `colors` if running Phase 1 Lights):
- **Clean** (`themes/clean.json`) — crisp sans-serif, smooth vector icons, rounded pills, radial charging ring
- **Terminal** (`themes/terminal.json`) — green-phosphor CRT HUD with corner ticks, scanlines, ASCII status, and block bars
- **Digital** (`themes/digital.json`) — beveled 7-segment VFD / Casio digital watch with ghost segments
- **C64** (`themes/c64.json`) — Commodore 64 BASIC V2 with 16-color Colodore palette, full 6×7 PETSCII JSON bitmap font, pixel weather icons, and blinking `READY.` cursor
- **LCARS** (`themes/lcars.json`) — LCARS interface with rounded top/bottom elbows, segmented color rail, and pill bars

### Phase 3 — Animated Declarative JSON Themes
Add bounded pure-JSON sprite animations, motion paths, deterministic particles, and rotating skits (gracefully degrading to static scenes on Phase 2 and color palettes on Phase 1):
- **Waka-Waka** (`themes/waka-waka.json`) — animated 80s arcade maze with disappearing pellets, ghosts, and power-pellet chase skit
- **Aquarium** (`themes/aquarium.json`) — continuous reef tank with swimming tropical fish, swaying kelp, rising bubbles, and day/night lighting
- **Castaway** (`themes/castaway.json`) — retro desert-island screensaver with 4 rotating skits (fishing, shark, coconut bonk, rescue ship) and day/night sky
- **Orbital** (`themes/orbital.json`) — retro space-station HUD showcasing tiled `grid`, proportional bitmap font, built-in `emoji` sprites (`🚀`, `🌙`, `⭐`, `🔥`, `🎵`), picture-mask `meter` gauges, scrolling titles, and inline message emojis

## Installation (Callback 8020)

1. Install a **Lights** helper RPM with the JSON theme hook (`Phase 1` for color palettes, or `Phase 2` for full rich themes) and turn on **Front screen** in Lights.
2. Install `out/lights-themes.rpm` on the phone.
3. Open **Lights Themes** to preview all 13 screens live and apply any theme.

## Adding Custom or AI-Created `.json` Themes

See **[THEME_GUIDE.md](THEME_GUIDE.md)** and **[ThemeTemplate.json](ThemeTemplate.json)**. Drop any `.json` theme into:
- `/home/defaultuser/.local/share/callback-lights/themes/`
- `/home/defaultuser/android_storage/LightsThemes/`

Then open **Lights Themes** and pull down to **Reload Themes**.

## Browser Theme Previewer

Open [`docs/index.html`](docs/index.html) locally or on GitHub Pages to preview all 13 screens live, toggle **Phase 1 (Colors Only)** vs **Phase 2 (Full)** rendering, edit or drop `.json` files, validate against the schema, and copy a ready-to-use AI prompt.

## Building the RPM

```sh
./build.sh
# -> out/lights-themes.rpm
```

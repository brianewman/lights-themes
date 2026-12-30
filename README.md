# Lights Themes for Callback 8020

Standalone Sailfish OS theme picker app, theme pack, and browser theme previewer for **[Callback Lights](https://github.com/hozemigel/callback-lights)** (using the External Theme Hook API v1).

Add, modify, preview, and switch front-screen themes on your own release schedule — completely outside of the Lights update cycle.

## Included Themes

- **Dots** (built-in Lights default)
- **Clean** (`themes/clean.js`) — crisp modern sans-serif typography, smooth vector icons, subtle dark pills
- **Terminal** (`themes/terminal.js`) — retro green-phosphor CRT HUD with scanlines and block bars
- **Digital** (`themes/digital.js`) — classic seven-segment VFD / Casio digital watch aesthetic
- **C64** (`themes/c64.js`) — Commodore 64 BASIC V2 with authentic 16-color Colodore VIC-II palette and PETSCII bitmap font

## Installation (Callback 8020)

1. Install a version of **Lights** (`lights-helper.rpm`) that includes the **External Theme Hook (API v1)**, and turn on **Front screen** in Lights.
2. Build or download `lights-themes.rpm` and open it on the phone to install.
3. Open **Lights Themes** from the app launcher to preview all 13 screens live and apply any theme in one tap (or with the keypad: Up/Down selects theme, Left/Right cycles screens, OK applies).

## Adding Your Own (or AI-Created) Themes

Every theme is a single ES5 Canvas 2D JavaScript file (`128 × 160` px). See **[THEME_GUIDE.md](THEME_GUIDE.md)** and **[ThemeTemplate.js](ThemeTemplate.js)** for the full specification and AI prompting tips.

Drop custom `.js` themes into either folder on the phone:
- `/home/defaultuser/.local/share/callback-lights/themes/`
- `/home/defaultuser/android_storage/LightsThemes/`

Then open **Lights Themes** and pull down to **Reload Themes**.

## Browser Theme Previewer

Open [`docs/index.html`](docs/index.html) locally (or via GitHub Pages) to:
- Preview bundled themes or drop/paste any custom `.js` theme across all **13 front-screen views** side-by-side.
- Toggle 12h/24h time, live animations, music volume-key modes, and English/Czech localization.
- Automatically check your theme for QtQuick 2.6 ES5 compatibility issues before copying it to the phone.

## Building the RPM

```sh
./build.sh
# -> out/lights-themes.rpm
```

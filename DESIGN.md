# External Data-Only JSON Themes for Callback Lights (Phase 1 & Phase 2)

Technical design and implementation overview for upstream review.

## 1. Motivation & Design Goals

External themes let users customize the Callback 8020 front screen (`128 × 160`) and iterate on new looks outside of Lights' release cycle, without adding theme-specific code or assets to Lights itself.

Because the front screen runs inside `lipstick` (the phone's home-screen compositor), the design enforces five hard constraints:

1. **Zero executable code in themes.** Theme files are pure JSON data (`JSON.parse` only). No `eval`, no `Function`, no dynamic QML/JS imports, and no image-decoder surface.
2. **Bounded work per frame and per load.** Every array, font, glyph, pixel picture, and file size is capped at parse time so a malformed or hostile file cannot hang or OOM `lipstick`.
3. **Zero impact on `lights.apk` and zero overhead when unused.** Neither Phase 1 nor Phase 2 touches the Android app (`src/` or `AndroidManifest.xml`), adds new RPM/QML dependencies, or changes built-in Dots when no external theme is configured.
4. **100% theme-agnostic renderer.** Lights contains no theme names, presets, or theme-specific branches. All styling and layouts live in external `.json` files.
5. **Incremental, backwards-compatible progression.** Phase 1 (colors only) and Phase 2 (declarative scenes) share the exact same `dconf` contract (`api: "json-1"`). Phase 2 themes degrade cleanly to their color palette on Phase 1 Lights, and Phase 1 palettes work unchanged on Phase 2 Lights.

---

## 2. Scope: Helper vs. Android App

| Component | Phase 1 (`colors`) | Phase 2 (`colors,scenes`) |
| :--- | :--- | :--- |
| **Android app (`lights.apk` / `src/`)** | **Unchanged** (0 lines) | **Unchanged** (0 lines) |
| **Native C binary (`helper/keys.c`)** | **Unchanged** (0 lines) | **Unchanged** (0 lines) |
| **RPM dependencies (`lights-helper.spec`)** | **Unchanged** | **Unchanged** |
| **Front screen (`helper/front/`)** | 11 files (`+179 / -27`) | 12 files (`+1,447 / -89` vs. `v2.3.3`, including `ThemeRender.js`) |
| **Theme picker UI** | Out of Lights (external companion app or `dconf`) | Out of Lights (external companion app or `dconf`) |

**Reference branch (clean Phase 1 + Phase 2 diff against `v2.3.3`, no PR opened):**  
https://github.com/hozemigel/callback-lights/compare/main...brianewman:callback-lights:json-themes-p2

**Live browser previewer & validator (runs the same `Draw.js` + `ThemeRender.js`):**  
- Full previewer: https://brianewman.github.io/lights-themes/  
- Phase 1 color palettes only: https://brianewman.github.io/lights-themes/?phase=1

```mermaid
flowchart LR
    Picker["External Theme Picker App<br/>(or user dconf write)"] -->|writes path & rev| Dconf["dconf<br/>/apps/lights-themes/*"]
    Dconf -->|reads path, writes api/caps/status| Main["helper/front/Main.qml<br/>(lipstick)"]
    Disk["Allowlisted .json file<br/>(<= 64 KB, pure data)"] -->|XMLHttpRequest file://| Main
    Main -->|loadThemeJson| Draw["helper/front/Draw.js<br/>(Phase 1 palette + Dots)"]
    Draw -->|Phase 2 scenes optional| TR["helper/front/ThemeRender.js<br/>(bounded 10-primitive renderer)"]
    Draw -->|Canvas 2D| Panel["128 x 160 Front Screen"]
    TR -->|Canvas 2D| Panel
```

---

## 3. IPC Contract (`dconf`)

Communication between Lights and any external theme picker uses five keys under `/apps/lights-themes/`:

| Key | Writer | Values | Purpose |
| :--- | :--- | :--- | :--- |
| `/apps/lights-themes/path` | External app / user | `""` or absolute `.json` path | Active theme file. Empty string = built-in Dots. |
| `/apps/lights-themes/rev` | External app / user | Opaque string (e.g. timestamp) | Changed to force hot-reload when editing a file in place. |
| `/apps/lights-themes/api` | Lights (`Main.qml`) | `"json-1"` | Signals that the JSON theme hook is installed and active. |
| `/apps/lights-themes/capabilities` | Lights (`Main.qml`) | `"colors"` (Phase 1) or `"colors,scenes"` (Phase 2) | Advertises which JSON sections this helper renders. |
| `/apps/lights-themes/status` | Lights (`Main.qml`) | `"builtin"`, `"ok <rev>"`, or `"error <rev>: <reason>"` | Reports load/validation outcome back to the picker. |

Hot-reload is debounced (`reloadTheme` 20 ms `Timer` in `Main.qml`) so updating both `path` and `rev` triggers a single file read and increments `themeRev`, causing active `Dots*.qml` pages to repaint.

---

## 4. Phase 1: Data-Only Color Palettes (`capabilities = "colors"`)

Phase 1 (submitted in PR #15: 11 files, `+179 / -27`, strictly inside `helper/front/`) keeps all drawing inside built-in **Dots** and only allows overriding palette colors.

### Helper Changes in Phase 1
- **`helper/front/Draw.js` (`+104 / -27`):**
  - Replaces hardcoded color constants (`#000000`, `#1b1b1b`, `#3a3a3a`, `#ffffff`, etc.) with palette variables initialized from `DEFAULTS`.
  - Adds `applyPalette(c)`, `clearTheme()`, `loadThemeJson(source)`, and `appTint(app, fallback)` (for optional per-app tint overrides like WhatsApp/Telegram/Signal/Viber/Mail).
  - Keeps `INK` (weather icon color map) and `TINTS` (app-sign color map) synchronized whenever a palette is applied.
  - Exposes `BG`, `GRID`, `UNLIT`, `GREY`, `WARN_RGB` for QML pages that draw Dots elements directly.
- **`helper/front/Main.qml` (`+78 / -2`):**
  - Watches `/apps/lights-themes/path` and `rev`, publishes `api`, `capabilities = "colors"`, and `status`.
  - Validates the path against the allowlist, reads the file asynchronously via `XMLHttpRequest` (`file://`), passes the string to `D.loadThemeJson(src)`, and increments `themeRev` (bound to every `Dots*.qml` page).
- **`helper/front/DotPage.qml`, `Dots*.qml` (`+24 / -4`):**
  - Add `property int theme: 0` and `onThemeChanged: board.requestPaint()`.
  - Replace hardcoded `#1b1b1b`, `#3a3a3a`, `#a8a8a8`, and `[245, 192, 0]` in `DotsCharge.qml` and `DotsClear.qml` with `D.GRID`, `D.UNLIT`, `D.GREY`, and `D.WARN_RGB`.

### Phase 1 JSON Format
All keys under `colors` are optional; omitted or malformed entries fall back to built-in Dots defaults:

```json
{
  "version": 1,
  "id": "phosphor-green",
  "name": "Phosphor Green",
  "author": "Brian Newman",
  "description": "Monochrome P1 green CRT phosphor palette for Dots.",
  "colors": {
    "background": "#030a05",
    "grid": "#0b2212",
    "unlit": "#184a26",
    "text": "#c8ffd4",
    "muted": "#39a85a",
    "accent": "#39ff6a",
    "ok": "#39ff6a",
    "warn": "#ffb833",
    "alarm": "#ffb833",
    "low": "#ff5048",
    "warm": "#88ffaa",
    "moon": "#c8ffd4",
    "apps": {
      "whatsapp": "#39ff6a",
      "telegram": "#52e5a8",
      "signal": "#39ff6a",
      "viber": "#78e08f",
      "mail": "#ffb833"
    }
  }
}
```

---

## 5. Phase 2: Bounded Declarative JSON Scenes (`capabilities = "colors,scenes"`)

Phase 2 builds directly on Phase 1. A theme that omits `screens` continues to render as built-in Dots with custom colors. A theme that defines `screens` can describe custom layouts, typography, bitmap fonts, pixel icons, gauges, and message views using **10 bounded declarative primitives** — still 100% pure JSON data.

### Helper Changes Added by Phase 2 (Beyond Phase 1)

1. **`helper/front/ThemeRender.js` (new `.pragma library`, 1,110 lines, strict ES5):**
   - Pure, stateless scene interpreter. Imports nothing and holds no global mutable state; receives `(ctx, T, D, ...)` from `Draw.js`.
   - Parses and normalizes optional `fonts`, `pictures`, `scanlines`, `common`, and `screens` once inside `parseConfig(data, pal)`.
   - Renders each of the 11 Lights screens (`face`, `charge`, `battery`, `call`, `news`, `textPage`, `clear`, `music`, `weather`, `alarm`, `countdown`) by building a flat state snapshot (`flags`, `vars`, `metrics`, `colors`) and executing the screen's capped element array.
   - Provides `layoutMessages(...)` for deterministic, theme-aware message wrapping and pagination (see §7).
2. **`helper/front/Draw.js` (+~205 / -24 lines over Phase 1):**
   - Imports `ThemeRender.js as TR` and stores the parsed config in `var richTheme = null`.
   - Adds a 1-line dispatch at the top of each draw entry point:
     `if (richTheme && TR.<screen>(ctx, richTheme, renderHelpers(), ...)) return`
     If the active theme does not define that screen, `TR.<screen>` returns `false` and execution falls straight through to built-in Dots (using the theme's `colors`).
   - Moves the remaining inline Canvas drawing out of `DotPage.qml`, `DotsCharge.qml`, and `DotsClear.qml` into `D.battery()`, `D.callBig()`, `D.charge()`, and `D.clear(..., rest)` so all 11 screens route uniformly through `Draw.js`.
   - Adds pure text helpers (`ellipsis`, `wrapText`, `cleanWho`, `cleanSong`, `cleanBand`, `drawSign`) and preserves raw UTF-8 strings (`rawGroup`, `rawWho`, `rawBody`, `rawList`, `rawSong`, `rawArtist`, `rawApp`) alongside Dots' uppercase ASCII fields so proportional/sans themes render natural casing.
   - Calls `TR.layoutMessages(...)` inside `textLines()` when a Phase 2 `textPage` is active so `letter.parts` and `letter.at[]` reflect the active theme's line capacity rather than Dots'.
3. **`helper/front/DotPage.qml`, `DotsCharge.qml`, `DotsClear.qml` (net simplification):**
   - `DotsCharge.qml`: removes the second stacked `Canvas` (`bolt`) and delegates to `D.charge(ctx, time, level, t)`.
   - `DotsClear.qml`: removes the 30-`Rectangle` `Repeater` countdown bar and delegates to `D.clear(ctx, lines, done, rest)`.
   - `DotPage.qml`: delegates `battery` and `callBig` to `D.battery(...)` and `D.callBig(...)`.
4. **`helper/front/Main.qml` (2-line change over Phase 1):**
   - Publishes `capabilities = "colors,scenes"`.
   - Adds `themeRev;` dependency to the `letter` binding so switching themes while a message is open immediately recalculates message pagination.

---

## 6. Security Model & Resource Bounds

Because themes can live in user-writable storage (including `android_storage`), every untrusted input boundary is hardened:

### Path & File Validation (`Main.qml` & `Draw.js`)
- **Allowlisted Sailfish-owned directories only:**
  - `/usr/share/callback-lights-themes/themes/` (packaged system themes)
  - `/home/defaultuser/.local/share/callback-lights/themes/` (Sailfish user themes)
  - *Note:* Per review feedback on PR #15, `/home/defaultuser/android_storage/LightsThemes/` is **excluded** from the allowlist. Because QML's `XMLHttpRequest` reads the full file before JavaScript can inspect `src.length`, allowing an Android-writable folder would let an untrusted Android app place an oversized file there and stall `lipstick`. Restricting to the two Sailfish-owned paths closes that vector.
- **Path sanitization:** Must end in `.json`; rejects `..`, `\`, `?`, `#`, `\r`, `\n`.
- **File size cap:** Hard limit of **`65,536` bytes (64 KB)** checked before `JSON.parse`.
- **Schema version check:** Rejects `version > 1`, non-objects, arrays, and syntax errors; resets to built-in Dots and writes the failure reason to `/apps/lights-themes/status`.

### Data-Only Execution Guarantees (`ThemeRender.js`)
- **Zero code evaluation:** No `eval`, `new Function`, script injection, or dynamic expressions.
  - `when` conditions are comma-separated boolean flag lookups (`"group"`, `"!done,rest"`).
  - `{token}` text interpolation is a flat dictionary lookup (`st.vars[token]` or `D.tr(...)`).
  - Color specs are validated against `/^#[0-9a-fA-F]{6}$/` or looked up in `st.colors` / `T.c` (`$accent`, `$bat`, etc.).
- **No external asset I/O:** Bitmap fonts and pixel pictures are plain ASCII character arrays inside the JSON — no filesystem reads, no URLs, no PNG/SVG/font-file parser attack surface.

### Hard Parse-Time & Draw-Time Caps

| Resource | Cap | Where Enforced |
| :--- | :--- | :--- |
| JSON file size | `64 KB` (`65536` bytes) | `Draw.js` (`THEME_MAX_BYTES`) |
| Elements per screen (`common` + each screen) | `48` each (`MAX_ELEMENTS`) | `ThemeRender.js` (`parseElements`) |
| Custom bitmap fonts | `4` (`MAX_FONTS`) | `ThemeRender.js` (`parseFonts`) |
| Glyphs per bitmap font | `128` (`MAX_GLYPHS`) | `ThemeRender.js` (`parseBitmapFont`) |
| Glyph dimensions | `3..12 × 4..12` px (`MAX_GLYPH_DIM`) | `ThemeRender.js` (`parseBitmapFont`) |
| Custom pixel pictures | `24` (`MAX_PICTURES`) | `ThemeRender.js` (`parsePictures`) |
| Pixel picture dimensions | `<= 24 × 24` px (`MAX_PIC_DIM`) | `ThemeRender.js` (`parsePictures`) |
| Bitmap text scale | `1..6` | `ThemeRender.js` (`drawBitmapText`) |
| Picture scale | `1..4` | `ThemeRender.js` (`drawPicture`) |
| Bar / battery cells | `2..16` / `4..20` | `ThemeRender.js` (`drawBarEl`) |
| Scanline opacity | `0.0..0.6` | `ThemeRender.js` (`parseConfig`) |
| Message pages | `<= 3` (matching Dots) | `ThemeRender.js` (`layoutMessages`) |

**Worst-case per-frame draw budget:** Even with a maxed-out JSON file, `renderScene` executes at most `48 + 48 = 96` bounded primitive draws on a `128 × 160` Canvas and terminates unconditionally.

---

## 7. Performance, Pagination & Code Quality Details

### Performance & Battery
- **Zero overhead for Dots users:** With no theme configured (`path == ""`), `richTheme` is `null` and `ThemeRender.js` is never entered.
- **No per-frame parsing:** `JSON.parse`, hex validation, font/picture normalization, and element capping occur once per theme load (not during `onPaint`).
- **No extra timers or redraw frequency:** Phase 2 uses the exact same repaint cadence as built-in Dots (1 Hz clock colon, 4 Hz weather, charging timer only while `!full`, zero redraws when cover is dark `!lit`).
- **Fewer QtQuick scene-graph nodes:** Consolidating `DotsCharge.qml` (2 Canvases → 1) and `DotsClear.qml` (removing the 30-item `Repeater`) slightly reduces QML object count.
- **Strict ES5 / QtQuick 2.6:** Uses only ES5 (`var`, `function`, no `let`/`const`/arrow functions/template strings/`ctx.roundRect`), tested cleanly against QtQuick 2.6 `QJSEngine` and Canvas 2D on real Callback 8020 hardware.

### Message Pagination Synchronization (`layoutMessages`)
A subtle challenge with custom fonts/boxes is that `Main.qml` drives multi-page message navigation (`part`, `starts`, `shownPart`, `more()`) using `letter.parts` and `letter.at[]` returned by `D.textLines()`, which runs synchronously in QML before a Canvas `ctx` exists.

If `textLines()` wrapped using Dots' fixed width while `ThemeRender.js` re-wrapped with a different font/box, page counts and unread start-page indices (`at[n]`) would diverge (causing duplicate last pages or jumping to the wrong message).

Phase 2 solves this cleanly:
- `TR.layoutMessages(T, D, hasGroup, rawList, rawBody)` finds the active `{ type: "messages" }` element in `T.screens.textPage` and performs deterministic, `ctx`-free wrapping (exact column math for `bitmap` and `mono`, lightweight character-width estimation for `sans`).
- It applies the same whole-message page-break and 3-page overflow rules as Dots' `inRow()`, returning `{ rows, perPage, parts, at, multi, markIndent }`.
- `Draw.js` attaches that layout to `letter` and exposes its exact `parts` and `at[]` to `Main.qml`.
- `drawMessagesEl` draws the pre-paginated `rows` directly (with `D.ellipsis` as a defensive right-edge clip), guaranteeing 1:1 agreement between `Main.qml` navigation, `{pageFrac}`, and rendered text.

---

## 8. Phase 2 JSON Schema Reference

### Top-Level Structure
```json
{
  "version": 1,
  "id": "example",
  "name": "Example Theme",
  "author": "Author Name",
  "description": "Short description.",
  "scanlines": 0.14,
  "colors": {
    "background": "#000000",
    "surface": "#141a21",
    "border": "#58d5f5",
    "grid": "#1b1b1b",
    "unlit": "#3a3a3a",
    "text": "#ffffff",
    "muted": "#a8a8a8",
    "accent": "#58d5f5",
    "ok": "#3be378",
    "warn": "#ffd84d",
    "alarm": "#ff9a3c",
    "low": "#ff5048",
    "warm": "#ff7a5c",
    "moon": "#ffd8a0",
    "rail": ["#ff9966", "#cc99cc", "#9999ff"],
    "apps": { "whatsapp": "#25d366" }
  },
  "fonts": {
    "pet": { "width": 6, "height": 7, "glyphs": { "A": [".####.", "..."] } }
  },
  "pictures": {
    "clear_night": ["...yyy...", "..."]
  },
  "common": [ /* elements drawn first on every themed screen */ ],
  "screens": {
    "face": [ /* up to 48 elements */ ]
  }
}
```
- **Screen keys:** `face`, `charge`, `battery`, `call`, `news`, `textPage`, `clear`, `music`, `weather`, `alarm`, `countdown`. Any omitted screen falls back to Dots using `colors`.
- **Picture palette characters:** `#`/`w` (`text`), `a` (`accent`), `c` (`warm`), `y` (`warn`), `g` (`ok`), `r` (`low`), `m` (`muted`), `o` (`alarm`), `b` (`bg`); `.` and space are transparent.

### Color Tokens (`resolveColor`)
Any element color field accepts a literal `#rrggbb` or a `$token`:
- **Static palette tokens:** `$bg`, `$surface`, `$border`, `$grid`, `$unlit`, `$text`, `$muted`, `$accent`, `$ok`, `$warn`, `$alarm`, `$low`, `$warm`, `$moon`, `$rail0`, `$rail1`, `$rail2`.
- **State-aware tokens:** `$bat` (low/ok/accent by battery %), `$batVfd` (low/accent), `$charge` (ok when full, else warn), `$chargeAlarm`, `$app` (sender app tint), `$news` (ok for call, low for missed, app for message), `$borderState`, `$rail0State`–`$rail2State`, `$colon`, `$ringing`, `$skipPrev`, `$skipNext`, `$skipPlay`, `$musicAccent`.

### The 10 Declarative Element Primitives

| `type` | Purpose | Key Properties |
| :--- | :--- | :--- |
| `rect` | Filled/stroked rectangle or rounded card | `x, y, w, h, r?, fill?, stroke?, strokeWidth?, alpha?` |
| `circle` | Filled/stroked circle or badge | `cx, cy, r, fill?, stroke?, strokeWidth?, alpha?` |
| `text` | Templated sans, monospace, or JSON bitmap text | `x, y, text, font? ("sans"\|"mono"\|"bitmap"), fontName?, size?, bold?, scaleX?, scaleY?, align?, baseline?, maxW?, maxLines?, lineHeight?, clip?, padR?, prefix?, suffix?, uppercase?, glowColor?, color?` |
| `7seg` | Beveled 7-segment display with ghost segments | `cx, cy, text, dw, dh, dt?, color?, offColor?, colonWhen?, align?` |
| `bar` | Progress/level bar or battery icon | `x, y, w, h, value ("level"\|"rest"\|"volume"\|"countdown"), style ("pill"\|"blocks"\|"battery"\|"verticalBattery"), cells?, gap?, pulse?, minLit?, color?, offColor?, borderColor?, pulseColor?, blinkColor?` |
| `ring` | Radial progress ring (e.g. charging) | `cx, cy, r, width?, value, color?, offColor?, cometColor?` |
| `signal` | Cellular bars / flight mode / NO SIM + Wi-Fi | `x, y, w, style ("vector"\|"bars"\|"pixel"), fontName?, color?, offColor?, mutedColor?, errColor?, wifiColor?` |
| `sky` | Animated weather icon (with optional `pictures["<kind>_day"\|"_night"]` override) | `cx, cy, style ("vector"\|"blocky"\|"ascii"\|"pixel"), picScale?, sunColor?, moonColor?, cloudColor?, mutedColor?, rainColor?` |
| `icon` | Built-in app logo, bolt, handset, or JSON pixel picture | `kind ("app"\|"bolt"\|"handset"\|"picture"), x?, y?, cx?, cy?, name?, scale?, color?` |
| `messages` | Paginated single/multi-message text block | `x, y, w, h, font?, fontName?, size?, bold?, lineHeight?, uppercase?, color?, markerColor?` |

Every element also supports `when` (comma-separated flags with optional `!` negation, e.g. `"!done,group"`).

### Screen Variables (`{var}`) & Condition Flags (`when`)
- **Common (all screens):** `{clock}`, `{hour}`, `{minute}`, `{sep}`, `{day}`, `{level}`, `{pct}`, `{tr:<KEY>}`; flags: `level`, `low`, `full`, `shortHour`, `alert`, `colon`, `blink`.
- **`face`:** flags `signal`.
- **`charge`:** `{chargeLabel}` (`"FULL"` / `"CHARGING"`).
- **`call` / `news`:** `{who}`, `{group}`, `{many}`, `{app}`, `{kindLabel}`; flags `call`, `missed`, `message`, `many`, `group`, `appSign`.
- **`textPage`:** `{sender}`, `{group}`, `{header}`, `{age}`, `{pageNum}`, `{pageCount}`, `{pageFrac}`; flags `group`, `pages`, `appSign`.
- **`clear`:** `{who}`, `{group}`, `{clearLabel}`, `{clearedLabel}`, `{yesLabel}`, `{noLabel}`; flags `done`, `rest`, `group`.
- **`music`:** `{song}`, `{artist}`, `{vol}`, `{volMax}`, `{playLabel}`, `{musicBadge}`; flags `volume`, `pause`, `seek`, `track`, `playing`, `artist`.
- **`weather`:** `{temp}`, `{high}`, `{low}`, `{city}`, `{cityMark}`, `{cityDot}`, `{sky}`, `{skyCode2}`; flags `here`, `day`, `city`.
- **`alarm`:** `{alarmHour}`, `{alarmMinute}`, `{alarmTime}`, `{alarmBelow}`, `{alarmLabel}`; flags `ringing`.
- **`countdown`:** `{seconds}`, `{mod16}`.

---

## 9. Reviewer Notes & Trade-Offs Worth Discussing

These are the design points most likely to come up in code review:

1. **File-size check before read (optional further hardening):**
   - Dropping `android_storage/LightsThemes/` prevents untrusted Android apps from planting an oversized file. If we ever want even tighter protection on `~/.local/share/callback-lights/themes/`, a tiny helper check (or `stat` before reading) could reject >64 KB files before `XMLHttpRequest` reads them into memory.
2. **`ThemeRender.js` footprint (~1,110 lines):**
   - The file is completely self-contained and only loaded when a theme defines `screens`. Roughly a third of its lines are the 4 weather icon styles (`vector`/`blocky`/`ascii`/`pixel`), 7-segment geometry, and `layoutMessages`.
   - If a smaller initial Phase 2 surface is preferred, optional primitives (`7seg`, `ring`, or extra `sky` styles) can be trimmed without changing the core architecture.
3. **`layoutMessages` width estimation for proportional `sans` fonts:**
   - Because `D.textLines()` runs in `Main.qml` without a Canvas `ctx`, proportional `sans` line wrapping uses a conservative per-character width table (`estCharW`) plus `D.ellipsis` safety clipping at draw time. For `bitmap` and `mono` fonts, column wrapping is exact.
   - An alternative would be having `DotsText.qml` report measured pages back to `Main.qml`, at the cost of a 1-frame layout feedback loop and tighter coupling between `DotsText.qml` and `Main.qml`.
4. **Proving expressiveness without theme coupling:**
   - Five visually distinct themes (`Clean`, `Terminal`, `Digital`, `C64` with full 6×7 PETSCII font and pixel weather art, and `LCARS`) plus 14 Phase 1 color palettes all run strictly on this schema with zero theme-specific code in Lights.
   - A standalone offline-capable browser previewer and validator (`lights-themes/docs/index.html`) runs the exact same `Draw.js` + `ThemeRender.js` source files for rapid verification.
5. **Future extensibility (Phase 3 animations):**
   - Because unknown JSON keys and unknown element `type` values are safely ignored by `ThemeRender.js`, future declarative animation primitives (sprite frames, keyframed paths, bounded particles, skits) can layer on cleanly later (`capabilities = "colors,scenes,anim"`) without breaking Phase 1 or Phase 2 themes.

# Creating Data-Only JSON Themes for Callback Lights

Callback Lights external themes are **100% pure JSON data** — zero executable code, strictly bounded, completely theme-agnostic inside Lights, and safe to run inside the phone's home screen (`lipstick`).

The format is organized into **three backwards-compatible phases**. Each phase is clearly separated below so you (or an AI assistant) can target **Phase 1**, **Phase 2**, or **Phase 3** without accidentally using features unsupported by your target helper:

| Phase | Helper `capabilities` | What You Can Build | Reference Examples |
| :---: | :--- | :--- | :--- |
| **Phase 1** | `"colors"` | Recolour built-in **Dots** using semantic hex palettes and per-app tints. | `phosphor-green`, `amber-crt`, `aquamarine`, `tangerine` |
| **Phase 2** | `"colors,scenes"` | Full static `128 × 160` custom layouts using **10 bounded primitives**, custom bitmap fonts, pixel pictures, and scanlines. | `clean`, `terminal`, `digital`, `c64`, `lcars` |
| **Phase 3** | `"colors,scenes,anim"` | Bounded declarative animations (`<= 10 fps`), sprites, particles, skits, `grid`/`meter` gauges, built-in pixel emojis, proportional bitmap fonts, and **all-screen live weather responsiveness**. | `waka-waka`, `aquarium`, `castaway`, `orbital` |

Any screen omitted from `screens` automatically falls back to built-in **Dots** (using your `colors`). Higher-phase themes degrade safely on lower-phase helpers (Phase 2/3 themes fall back to their Phase 1 `colors` on a Phase 1 helper; unknown Phase 3 element types and keys are safely ignored on a Phase 2 helper).

---

## 1. Quick Start

1. Open [the live browser Theme Previewer](https://brianewman.github.io/lights-themes/) (or [`docs/index.html`](docs/index.html) locally) to edit, validate, and preview all **13 screens live** — including **Weather**, **Night**, **Music Mode**, **12h/24h**, **Language**, and **Skit** controls (or use [`?phase=1`](https://brianewman.github.io/lights-themes/?phase=1) for Phase 1 palettes only).
2. Start from [`ThemeTemplate.json`](ThemeTemplate.json) (or any theme in [`themes/`](themes/)), or paste this guide (or the previewer's **Copy AI Prompt** button) into an AI assistant and tell it which phase (`Phase 1`, `Phase 2`, or `Phase 3`) you want to target.
3. Copy your `.json` file onto your Callback 8020 into:
   - `/home/defaultuser/.local/share/callback-lights/themes/` *(recommended user themes directory supported across all builds)*.
   - *(Note: `/home/defaultuser/android_storage/LightsThemes/` is only enabled in local development builds and is excluded from upstream Lights for security; see [DESIGN.md](./DESIGN.md#6-security-model--resource-bounds).)*
4. Open **Lights Themes** on the phone, pull down to **Reload Themes**, preview, and tap **Apply**.

---

## 2. Phase 1 Schema — `colors` *(Supported in Phase 1, 2, and 3)*

A **Phase 1** theme contains **only** metadata and `colors` (no `screens`). Every color must be a 6-digit hex string (`"#rrggbb"`). Every key is optional and falls back to built-in Dots defaults.

```json
{
  "version": 1,
  "id": "amber-crt",
  "name": "Amber CRT",
  "author": "Your Name",
  "description": "Warm vintage P3 amber monochrome terminal palette.",
  "colors": {
    "background": "#0c0702",
    "grid": "#241606",
    "unlit": "#4a2e0c",
    "text": "#ffe0a0",
    "muted": "#b87a24",
    "accent": "#ffb000",
    "ok": "#ffd050",
    "warn": "#ff8c00",
    "alarm": "#ffb000",
    "low": "#ff4828",
    "warm": "#ff9933",
    "moon": "#ffe0a0",
    "apps": { "whatsapp": "#ffb000", "telegram": "#ffcc55" }
  }
}
```

| Key | Phase | Default | Used for |
|---|:---:|---|---|
| `background` | 1+ | `#000000` | Screen fill and text backing (`$bg`) |
| `grid` | 1+ | `#1b1b1b` | Unlit dot-matrix grid — set equal to `background` to hide the grid (`$grid`) |
| `unlit` | 1+ | `#3a3a3a` | Dim bars, Wi-Fi arcs, bolt/volume dots, ghost segments (`$unlit`) |
| `text` | 1+ | `#ffffff` | Primary text (`$text`) |
| `muted` | 1+ | `#a8a8a8` | Secondary text (`$muted`) |
| `accent` | 1+ | `#5ab9ff` | Clock digits, artist/group/city names (`$accent`) |
| `ok` | 1+ | `#18c418` | Call handset, play/pause, cleared check (`$ok`) |
| `warn` | 1+ | `#f5c000` | Charging bolt, volume bar, sun, countdown (`$warn`) |
| `alarm` | 1+ | `#ff9a3c` | Alarm icon and clock (`$alarm`) |
| `low` | 1+ | `#ff5040` | Low battery, missed call, clear bin/YES (`$low`) |
| `warm` | 1+ | `#ff7a5c` | High temp and GPS pin (`$warm`) |
| `moon` | 1+ | `#ffd8a0` | Night moon (`$moon`) |
| `apps` | 1+ | *(none)* | Optional per-app icon tint overrides (`whatsapp`, `telegram`, `signal`, `viber`, `mail`) |
| `surface`, `border`, `rail` | **2+** | `#141a21`, `$accent`, `[$alarm,$accent,$warm]` | Optional card fill (`$surface`), border (`$border`), and 3-color rail array (`$rail0`..`$rail2`) |

---

## 3. Phase 2 Schema — Declarative Static Scenes *(Supported in Phase 2 and 3)*

> **Targeting Phase 2?** Stick strictly to Sections 2 and 3 and respect the Phase 2 limits (`<= 64 KB`, `<= 48` elements per screen, `<= 24` pictures `<= 24×24`). Do **not** use the Phase 3 features in Section 4.

### Top-Level Phase 2 Sections
- `fonts`: up to **4** named fixed-width custom bitmap fonts (`width: 3..12`, `height: 4..12`, up to `128` single-character `glyphs` using `#` lit / `.` transparent).
- `pictures`: up to **24** named pixel-art sprites (`<= 24×24` px in Phase 2; `<= 64` pictures up to `64×64` in Phase 3).
  - Built-in Phase 2 pixel symbols: `#`/`w` (`$text`), `a` (`$accent`), `c` (`$warm`), `y` (`$warn`), `g` (`$ok`), `r` (`$low`), `m` (`$muted`), `o` (`$alarm`), `b` (`$bg`); `.` and space are transparent.
  - Weather override convention: naming a picture `"<kind>_day"` or `"<kind>_night"` (e.g., `"clear_night"`, `"rain_day"`) lets `{ "type": "sky", "style": "pixel" }` draw your custom art automatically.
- `scanlines`: optional `0..0.6` horizontal scanline opacity drawn over the finished frame.
- `common`: optional element array drawn first on every themed screen (borders, frames, header bars).
- `screens`: map of any subset of the **11 screen names** (`face`, `charge`, `battery`, `call`, `news`, `textPage`, `clear`, `music`, `weather`, `alarm`, `countdown`) to arrays of declarative elements.

### Layering (Painter's Order)
Elements render strictly **back-to-front in JSON array order** (there is no `z` property):
1. `colors.background` solid fill
2. `common` array (`0 → N-1`)
3. `screens.<screen>` array (`0 → N-1`)
4. `scanlines` overlay (if `> 0`)

Put backdrops/frames earlier in the array and foreground labels/overlays later.

### The 10 Phase 2 Element Primitives

| `type` | Phase 2 Fields | Purpose |
|---|---|---|
| `"rect"` | `x, y, w, h, r?, fill?, stroke?, strokeWidth?, alpha?, when?` | Backgrounds, borders, cards, pills, dividers, elbows, cursors |
| `"circle"` | `cx, cy, r, fill?, stroke?, strokeWidth?, alpha?, when?` | Blinking dot colons, badges, indicators |
| `"text"` | `x, y, text, font? ("sans"\|"mono"\|"bitmap"), fontName?, size?, bold?, scaleX?, scaleY?, color?, glowColor?, align?, baseline?, maxW?, maxLines?, lineHeight?, uppercase?, clip?, padR?, prefix?, suffix?, when?` | Static or template-bound labels |
| `"7seg"` | `cx, cy, text, dw, dh, dt?, color?, offColor?, colonWhen?, align?, when?` | Beveled hexagonal 7-segment digits with ghost segments |
| `"bar"` | `x, y, w, h, value ("level"\|"rest"\|"volume"\|"countdown"), style ("pill"\|"blocks"\|"battery"\|"verticalBattery"), cells?, gap?, r?, pulse?, minLit?, color?, offColor?, borderColor?, pulseColor?, blinkColor?, when?` | Battery, charging, volume, countdown, and clear progress bars |
| `"ring"` | `cx, cy, r, width?, value, color?, offColor?, cometColor?, when?` | Circular radial arc gauge (with optional animated comet dot while charging) |
| `"signal"` | `x, y, w, style ("vector"\|"bars"\|"pixel"), fontName?, color?, offColor?, mutedColor?, wifiColor?, errColor?, when?` | Mobile signal, network type, flight/NO SIM, and Wi-Fi |
| `"sky"` | `cx, cy, style ("vector"\|"blocky"\|"ascii"\|"pixel"), picScale?, sunColor?, moonColor?, cloudColor?, mutedColor?, rainColor?, when?` | Weather sky icon (`weather` screen in Phase 2; any screen in Phase 3) |
| `"icon"` | `kind ("app"\|"bolt"\|"handset"\|"picture"), x?, y?, cx?, cy?, name?, scale?, centered?, color?, when?` | App logos, charging bolt, phone handset, or custom `pictures[name]` |
| `"messages"` | `x, y, w, h, font?, fontName?, size?, bold?, lineHeight?, color?, markerColor?, uppercase?, when?` | Single and multi-message paginated chat body for `textPage` |

### Phase 2 Color Tokens, Template Variables & `when` Flags
- **Color tokens (`resolveColor`):** Any color field accepts `#rrggbb` or a token:
  - Static: `$bg`, `$surface`, `$border`, `$grid`, `$unlit`, `$text`, `$muted`, `$accent`, `$ok`, `$warn`, `$alarm`, `$low`, `$warm`, `$moon`, `$rail0`..`$rail2`.
  - State-aware: `$bat`, `$batVfd`, `$charge`, `$chargeAlarm`, `$app`, `$news`, `$colon`, `$borderState`, `$rail0State`..`$rail2State`, `$ringing`, `$skipPrev`, `$skipNext`, `$skipPlay`, `$musicAccent`.
- **Template variables (`{...}`):**
  - Common: `{clock}`, `{hour}`, `{minute}`, `{sep}`, `{day}`, `{level}`, `{pct}`, `{tr:<KEY>}` (localized strings).
  - Screen-specific: `{chargeLabel}`, `{who}`, `{group}`, `{app}`, `{many}`, `{kindLabel}`, `{sender}`, `{header}`, `{age}`, `{pageNum}`, `{pageCount}`, `{pageFrac}`, `{clearLabel}`, `{clearedLabel}`, `{yesLabel}`, `{noLabel}`, `{song}`, `{artist}`, `{musicBadge}`, `{playLabel}`, `{vol}`, `{volMax}`, `{temp}`, `{high}`, `{low}`, `{city}`, `{cityMark}`, `{cityDot}`, `{sky}`, `{skyCode2}`, `{alarmHour}`, `{alarmMinute}`, `{alarmTime}`, `{alarmBelow}`, `{alarmLabel}`, `{seconds}`, `{mod16}`.
- **Phase 2 `when` flags** (comma-separated, `!` negates, e.g., `"!done,group"`):
  - Common: `level`, `low`, `full`, `shortHour`, `alert`, `colon`, `blink`.
  - Screen-specific: `signal` (`face`); `call`, `missed`, `message`, `many`, `group`, `appSign` (`call`/`news`); `group`, `pages`, `appSign` (`textPage`); `done`, `rest`, `group` (`clear`); `volume`, `pause`, `seek`, `track`, `playing`, `artist` (`music`); `here`, `day`, `city` (`weather`); `ringing` (`alarm`).

---

## 4. Phase 3 Schema — Declarative Animations & Expressive Primitives *(Phase 3 Only)*

> **Requires Phase 3 (`capabilities = "colors,scenes,anim"`).** Everything in this section is additive on top of Phase 2. See [DESIGN_PHASE3.md](./DESIGN_PHASE3.md) for architecture and security details.

### Top-Level Phase 3 Keys
- `fps` (`0..10`, default `0`): Repaint rate while the front screen is lit (`0` = static Phase 2 cadence; automatically halts when the cover is dark).
- `clock` (`"wake"` | `"wall"`, default `"wake"`): `"wake"` resets `t = 0` each time the page appears (great for skits); `"wall"` runs continuously on wall-clock time (great for aquariums/ambience).
- `skits` (`0..16`, default `0`) & `skitBy` (`"wake"` | `"minute"`, default `"wake"`): Cycles `st.skit` across wakes or minutes.
- `palette`: Map of up to **64** single-character pixel color symbols (`"#rrggbb"` or `"$token"`) shared across all `pictures` and `sprite` elements.

### Per-Element Phase 3 Modifiers
Any element supports:
- `skit`: `number` or `number[]` — only draws when `st.skit` matches (e.g., `"skit": 2` or `"skit": [0, 3]`).
- `rot`: `0 | 90 | 180 | 270`, `flipX`: `boolean`, `flipY`: `boolean` — pixel-exact rotation/mirroring for `sprite` and `icon` (`picture` / `emoji`).
- `remap`: `{ "<ch>": "#rrggbb" | "$token" }` — per-instance color swap on `sprite` / `icon` `picture` (reuse one sprite in multiple colors).
- `anim`: Pure closed-form animation object:
  - `cycle` (`>= 0.1` s, default `10`): Loop period for `show` and `path`.
  - `show`: `[start, end]` or `[[start, end], ...]` visibility intervals within `cycle`.
  - `path`: Keyframes `[time, x, y, flipX?, frameSet?]`, with optional `autoRotate: true` (snaps `rot` to movement axis `0/90/180/270`) or `autoFlipX: true`.
  - `x`, `y`, `alpha`: Independent tracks `{ from, to, period, phase?, mode? ("loop"|"pingpong"|"sin"|"blink"), relative?, autoFlipX?, invertFlip? }`.

### The 4 New Phase 3 Element Primitives

| `type` | Phase 3 Fields | Purpose |
|---|---|---|
| `"sprite"` | `x, y, frames: ["f1","f2"], frameSets?: {...}, fps?, phase?, scale? (1..4), centered?, flipX?, flipY?, rot?, remap?, skit?, anim?, when?` | Multi-frame animated pixel-art actor referencing `pictures` |
| `"particles"` | `x, y, w, h, count (1..16), vx?, vy?, sway?, size? (1..6), seed?, shape? ("circle"\|"ring"\|"square"), color?, alpha?, skit?, when?` | Stateless deterministic particle field (bubbles, rain, snow, stars, notes) |
| `"grid"` | `x, y, w, h, step? \| stepX?/stepY? (>= 3), size?, shape? ("square"\|"circle"), color?, alpha?, skit?, when?` | Tiled dot/pixel background pattern |
| `"meter"` | `cx/cy (or x/y), picture? \| emoji?, value ("level"\|"rest"\|"volume"\|"countdown"), dir? ("up"\|"down"\|"right"\|"left"), scale? (1..4), centered?, onColor?, offColor?, pulse?, pulseColor?, preserveColors?, skit?, when?` | Pixel-art or emoji masked fill gauge (e.g., charging rocket/heart/bolt) |

### Phase 3 Upgrades to Phase 2 Primitives
- **Built-in 35-Emoji `icon`:** `{ "type": "icon", "kind": "emoji", "emoji": "🚀", "cx": 64, "cy": 72, "scale": 2, "rot": 90, "flipY": true }` renders any of Dots' 35 built-in `9 × 9` pixel emojis with optional `color`, `rot`, `flipX`, `flipY`, and `anim`.
- **Inline Emojis in `text` & `messages`:** Set `"emojis": true` to render inline `9 × 9` pixel emojis (including emoji group-chat prefixes) inside `sans`, `mono`, and `bitmap` text.
- **Proportional Bitmap Fonts:** Set `"proportional": true` on an entry in `fonts` so narrow glyphs (`1`, `I`, `:`, `.`) use their actual row length instead of fixed `font.width`.
- **Vertical Centering (`vcenter: true`) & Line Scrolling (`scroll: true`) on multi-line `text`:** Centers wrapped `maxLines > 1` blocks vertically around `y`, and scrolls long song titles/sender names every 2 seconds on `music` and `news`.
- **Zero-Shift Blinking Colon:** On `face`, `{sep}` reserves the exact pixel width of `":"` when blinked off, so proportional `sans` and `bitmap` clocks never shift horizontally.

### Global Live Weather & Day/Night Responsiveness *(Phase 3)*
In Phase 3, Lights pushes the primary forecast (`weather[0]`) to **all 11 screens**, not just `weather`:
- **New `when` flags available on every screen:** `day`, `night` (synced to local sunrise/sunset; fallback `hour < 6 || hour >= 20`), `weather`, `clear`, `partly`, `cloud`, `fog`, `rain`, `snow`, `storm`, `cloudy`, `wet`, `here`, `city`.
- **Weather vars & `{ type: "sky" }` available on every screen:** `{temp}`, `{high}`, `{low}`, `{sky}`, `{skyCode2}`, `{city}`, `{cityMark}`, `{cityDot}`, and `{ "type": "sky" }` all work on Clock, Charging, Music, etc.
- **Graceful fallback when Weather is off:** `weather` is `false`, `clear` is `true`, and all adverse-weather flags (`cloudy`, `wet`, `rain`, `snow`, `storm`, `fog`, `partly`, `cloud`) are `false` — so `when: "day,!cloudy"` or `when: "clear"` shows your calm default scene, and `when: "weather"` cleanly hides optional temperature/sky widgets.

---

## 5. Safety Caps & Limits by Phase

| Resource | Phase 1 (`colors`) | Phase 2 (`colors,scenes`) | Phase 3 (`colors,scenes,anim`) |
| :--- | :---: | :---: | :---: |
| Maximum JSON file size | `64 KB` | `64 KB` | `128 KB` |
| Elements per screen (`common` & each screen) | — | `48` | `64` |
| Custom bitmap fonts / glyphs / dim | — | `4` / `128` / `12×12` | `4` / `128` / `12×12` *(+ `proportional`)* |
| Custom pixel pictures / max dim | — | `24` / `24×24` | `64` / `64×64` |
| Custom `palette` color symbols | — | — | `64` |
| Animation frame rate (`fps`) | `0` | `0` | `<= 10` fps *(paused when `!lit`)* |
| Particles per `particles` emitter | — | — | `<= 16` |
| Rotating `skits` | — | — | `<= 16` |
| Execution model | Pure `JSON.parse()` | Pure `JSON.parse()`, zero code | Pure `JSON.parse()`, stateless closed-form `f(t)`, zero code |

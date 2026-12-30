# Creating Data-Only JSON Themes for Callback Lights

Callback Lights external themes are **100% pure JSON data** — zero executable code, strictly bounded, completely theme-agnostic inside Lights, safe to share and drop into `android_storage`, and impossible to hang the phone's home screen.

The format has two clean tiers (with room for Phase 3 declarative animations later):
- **Phase 1 (`colors`)**: Recolours Lights' built-in **Dots** front screen using semantic hex colours.
- **Phase 2 (`screens`, `common`, `fonts`, `pictures`, `scanlines`)**: Full declarative `128 × 160` scene descriptions built from 10 bounded primitives — allowing completely custom layouts (`Clean`, `Terminal`, `Digital`, `C64`, `LCARS`, or anything else you imagine) with **zero theme-specific code inside Lights**.

Any screen omitted from `screens` automatically falls back to built-in **Dots** (using your `colors`).

---

## 1. Quick Start

1. Open [the browser Theme Previewer](https://brianewman.github.io/lights-themes/) (or [`docs/index.html`](docs/index.html) locally) to edit, validate, and preview all **13 screens live** — including a **Phase 1 vs Phase 2** toggle.
2. Copy [`ThemeTemplate.json`](ThemeTemplate.json) (or any file in [`themes/`](themes/)), customize it, or paste this guide into an AI assistant to generate a new theme.
3. Copy your `.json` file onto your Callback 8020 into either:
   - `/home/defaultuser/.local/share/callback-lights/themes/`, or
   - `/home/defaultuser/android_storage/LightsThemes/` (USB MTP / Android file managers).
4. Open **Lights Themes** on the phone, pull down to **Reload Themes**, preview, and tap **Apply**.

---

## 2. Phase 1 Schema — `colors` (Works on Dots)

Every color must be a 6-digit hex string (`"#rrggbb"`). Every key is optional.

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

| Key | Default | Used for |
|---|---|---|
| `background` | `#000000` | Screen fill and text backing (`$bg`) |
| `grid` | `#1b1b1b` | Unlit dot-matrix grid — set equal to `background` to hide the grid (`$grid`) |
| `unlit` | `#3a3a3a` | Dim bars, Wi-Fi arcs, bolt/volume dots, ghost segments (`$unlit`) |
| `text` | `#ffffff` | Primary text (`$text`) |
| `muted` | `#a8a8a8` | Secondary text (`$muted`) |
| `accent` | `#5ab9ff` | Clock digits, artist/group/city names (`$accent`) |
| `ok` | `#18c418` | Call handset, play/pause, cleared check (`$ok`) |
| `warn` | `#f5c000` | Charging bolt, volume bar, sun, countdown (`$warn`) |
| `alarm` | `#ff9a3c` | Alarm icon and clock (`$alarm`) |
| `low` | `#ff5040` | Low battery, missed call, clear bin/YES (`$low`) |
| `warm` | `#ff7a5c` | High temp and GPS pin (`$warm`) |
| `moon` | `#ffd8a0` | Night moon (`$moon`) |
| `surface`, `border`, `rail` | *(Phase 2)* | Optional card/header fill (`$surface`), border (`$border`), and 3-color rail array (`$rail0`..`$rail2`) |
| `apps` | *(none)* | Optional per-app icon tint overrides (`whatsapp`, `telegram`, `signal`, `viber`, `mail`) |

---

## 3. Phase 2 Schema — Declarative JSON Scenes

A Phase 2 theme adds optional top-level sections:
- `fonts`: up to **4** named custom bitmap fonts (each max `12×12` px, max `128` glyphs).
- `pictures`: up to **24** named pixel-art sprites (each max `24×24` px).
- `scanlines`: optional `0..0.6` horizontal scanline opacity drawn over the finished frame.
- `common`: optional list of elements drawn first on every screen (e.g. borders, frames, elbows, header bars).
- `screens`: map of screen names (`face`, `charge`, `battery`, `call`, `news`, `textPage`, `clear`, `music`, `weather`, `alarm`, `countdown`) to arrays of up to **48** elements.

### The 10 Bounded Element Primitives

| `type` | Key fields | Purpose |
|---|---|---|
| `"rect"` | `x, y, w, h, r?, fill?, stroke?, strokeWidth?, alpha?, when?` | Backgrounds, borders, cards, pills, dividers, elbows, cursors |
| `"circle"` | `cx, cy, r, fill?, stroke?, strokeWidth?, when?` | Blinking dot colons, badges, indicators |
| `"text"` | `x, y, text, font? ("sans"\|"mono"\|"bitmap"), fontName?, size?, scaleX?, scaleY?, color?, glowColor?, align?, baseline?, maxW?, maxLines?, lineHeight?, uppercase?, clip?, padR?, prefix?, suffix?, when?` | Any static or template-bound label |
| `"7seg"` | `cx, cy, text, dw, dh, dt?, color?, offColor?, colonWhen?, align?, when?` | Beveled hexagonal 7-segment digits with ghost segments |
| `"bar"` | `x, y, w, h, value ("level"\|"rest"\|"volume"\|"countdown"), style ("pill"\|"blocks"\|"battery"\|"verticalBattery"), cells?, gap?, r?, pulse?, pulseColor?, color?, offColor?, borderColor?, when?` | Battery, charging, volume, countdown, and clear progress bars |
| `"ring"` | `cx, cy, r, width?, value, color?, offColor?, cometColor?, when?` | Circular radial arc gauge (with optional animated comet dot) |
| `"signal"` | `x, y, w, style ("vector"\|"bars"\|"pixel"), fontName?, color?, offColor?, mutedColor?, wifiColor?, errColor?, when?` | Mobile signal, network type, flight/NO SIM, and Wi-Fi |
| `"sky"` | `cx, cy, style ("vector"\|"blocky"\|"ascii"\|"pixel"), sunColor?, moonColor?, cloudColor?, mutedColor?, rainColor?, scale?, when?` | Animated weather sky icon |
| `"icon"` | `kind ("app"\|"bolt"\|"handset"\|"picture"), x?, y?, cx?, cy?, name?, scale?, color?, when?` | App logos, charging bolt, phone handset, or custom `pictures[name]` |
| `"messages"` | `x, y, w, h, font?, fontName?, size?, lineHeight?, color?, markerColor?, uppercase?, when?` | Single and multi-message wrapped chat body for `textPage` |

### Dynamic Color Tokens (`$...`) & Conditional `when` Flags
- **Color tokens:** Any color field accepts `#rrggbb` or a semantic token: `$bg`, `$surface`, `$border`, `$grid`, `$unlit`, `$text`, `$muted`, `$accent`, `$ok`, `$warn`, `$alarm`, `$low`, `$warm`, `$moon`, `$rail0`..`$rail2`, plus state-aware tokens `$bat`, `$batVfd`, `$charge`, `$chargeAlarm`, `$app`, `$news`, `$colon`, `$borderState`, `$rail0State`..`$rail2State`, `$ringing`, `$skipPrev`, `$skipNext`, `$skipPlay`, `$musicAccent`.
- **Template variables (`{...}`):** `{clock}`, `{hour}`, `{minute}`, `{sep}`, `{day}`, `{level}`, `{pct}`, `{chargeLabel}`, `{who}`, `{group}`, `{app}`, `{many}`, `{kindLabel}`, `{sender}`, `{header}`, `{age}`, `{pageNum}`, `{pageCount}`, `{pageFrac}`, `{clearLabel}`, `{clearedLabel}`, `{yesLabel}`, `{noLabel}`, `{song}`, `{artist}`, `{musicBadge}`, `{playLabel}`, `{vol}`, `{volMax}`, `{temp}`, `{high}`, `{low}`, `{city}`, `{cityMark}`, `{cityDot}`, `{sky}`, `{skyCode2}`, `{alarmTime}`, `{alarmBelow}`, `{alarmLabel}`, `{seconds}`, `{mod16}`, and `{tr:KEY}` for localized strings.
- **Visibility flags (`when`):** Comma-separated flags (`!` negates): `signal`, `colon`, `blink`, `level`, `low`, `full`, `shortHour`, `alert`, `call`, `missed`, `message`, `many`, `group`, `appSign`, `pages`, `done`, `rest`, `volume`, `pause`, `seek`, `track`, `playing`, `artist`, `here`, `day`, `city`, `ringing`.

---

## 4. Safety Caps (Guaranteed Fast in `lipstick`)

- Maximum file size: **64 KB**
- Pure `JSON.parse()` only — zero executable code, zero expression evaluation
- Max **48** elements per screen, max **4** bitmap fonts (`12×12`, 128 glyphs), max **24** pictures (`24×24`)
- Strict `#rrggbb` color validation and automatic per-screen fallback to built-in Dots

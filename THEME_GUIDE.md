# Creating Data-Only JSON Themes for Callback Lights

Callback Lights external themes are **100% pure JSON data** — zero executable code, strictly bounded, safe to share and drop into `android_storage`, and impossible to hang the phone's home screen.

The format has two incremental tiers:
- **Phase 1 (`colors`)**: Recolours Lights' built-in **Dots** front screen using semantic hex colours.
- **Phase 2 (`frame`, `typography`, `elements`)**: Builds on Phase 1 with selectable screen chrome (`plain`, `crt`, `border`, `lcars`), clock/text styles (`sans`, `mono`, `7seg`, or custom pixel `bitmapFont`), and bounded pixel-art `pictures`.

Any omitted field or section automatically falls back to built-in **Dots**.

---

## 1. Quick Start

1. Open [`docs/index.html`](docs/index.html) in any browser to edit, preview all **13 screens live**, and toggle **Phase 1 (Colors Only)** vs **Phase 2 (Full)** preview modes.
2. Copy [`ThemeTemplate.json`](ThemeTemplate.json) (or any file in [`themes/`](themes/)) and customize it — or ask an AI assistant to generate one using this guide.
3. Copy your `.json` file onto your Callback 8020 into either:
   - `/home/defaultuser/.local/share/callback-lights/themes/`, or
   - `/home/defaultuser/android_storage/LightsThemes/` (accessible over USB MTP or Android file managers).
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
    "apps": {
      "whatsapp": "#ffb000",
      "telegram": "#ffcc55",
      "signal": "#ff9922",
      "viber": "#e09030",
      "mail": "#ffd066"
    }
  }
}
```

| Key | Default | Used for |
|---|---|---|
| `background` | `#000000` | Screen fill and text backing |
| `grid` | `#1b1b1b` | Unlit dot-matrix grid (set equal to `background` for a clean grid-less look) |
| `unlit` | `#3a3a3a` | Dim signal bars, Wi-Fi arcs, volume/bolt unlit dots, 7-seg ghost segments |
| `text` | `#ffffff` | Primary text (date, battery %, small clock, names, song title, current temp) |
| `muted` | `#a8a8a8` | Secondary text (time ago, page numbers, low temp, inactive controls) |
| `accent` | `#5ab9ff` | Big clock digits, artist/group/city names, message start marker |
| `ok` | `#18c418` | Incoming call handset, play/pause, cleared checkmark |
| `warn` | `#f5c000` | Charging bolt, volume bar, active music key, sun, countdown bar |
| `alarm` | `#ff9a3c` | Alarm icon and clock |
| `low` | `#ff5040` | Low battery, missed call, clear bin / YES, hearts |
| `warm` | `#ff7a5c` | High temp and GPS pin |
| `moon` | `#ffd8a0` | Night moon icon (defaults to `warm` if set) |
| `apps` | *(none)* | Optional per-app icon tint overrides (`whatsapp`, `telegram`, `signal`, `viber`, `mail`) |

---

## 3. Phase 2 Schema — `frame`, `typography`, `elements`

Add any of these optional sections to transform layout, chrome, and typography (while staying 100% pure JSON data):

### Extra Phase 2 `colors` keys
- `surface`: card / header bar background (`#rrggbb`)
- `border`: outer frame or CRT bezel color (`#rrggbb`)
- `rail`: array of 3 hex colors for `"lcars"` elbow & vertical rail segments (e.g. `["#ff9966", "#cc99cc", "#9999ff"]`)

### `frame`
- `style`: `"dots"` | `"plain"` | `"crt"` (inset border + corner ticks) | `"border"` (thick outer border) | `"cbm"` (authentic Commodore 8-bit disk-directory screen with reverse-video header, `dirRow`, `blocksFree`, and `READY.` cursor) | `"lcars"` (Star Trek LCARS elbow + segmented left rail + footer pill)
- `borderWidth`: `0..10` (pixels, for `"border"` style; default `6`)
- `header`: `"none"` | `"minimal"` | `"bar"` | `"lcars"`
- `cardRadius`: `0..16` (rounded corner radius for cards/pills)
- `scanlines`: `0..0.6` (CRT horizontal scanline opacity, e.g. `0.28`)
- `dividers`: `true` | `false` (subtle horizontal LCD rules above/below the clock)

### `typography`
- `clock`: `"dots"` | `"sans"` | `"mono"` | `"7seg"` (beveled 7-segment digits with `unlit` ghost segments) | `"bitmap"`
- `text`: `"dots"` | `"sans"` | `"mono"` | `"bitmap"`
- `uppercase`: `true` | `false`
- `bitmapFont` *(optional, bounded max `12×12` px, max `128` glyphs)*:
  ```json
  "bitmapFont": {
    "width": 6,
    "height": 7,
    "glyphs": {
      "0": [".####.", "##..##", "##.###", "###.##", "##..##", "##..##", ".####."],
      "A": ["..##..", ".####.", "##..##", "######", "##..##", "##..##", "##..##"]
    }
  }
  ```

### `elements`
- `icons`: `"dots"` | `"vector"` | `"ascii"` | `"pixel"`
- `bar`: `"dots"` | `"pill"` | `"blocks"`
- `charge`: `"bolt"` | `"ring"` (radial circular arc) | `"bar"`
- `headerTitle`: up to 16 chars (e.g. `"SYS READY"`, `"LCARS 47"`, `'0 "LIGHTS" 80'`)
- `footer`: up to 16 chars (e.g. `"READY."`, `"STARDATE"`)
- `cursor`: `true` | `false` (blinking block cursor after `footer`)
- `prompt`: up to 4 chars (e.g. `"> "`)
- `pictures` *(optional, bounded max `24×24` px, max `24` sprites)*: map of weather keys (`clear`, `partly`, `cloud`, `fog`, `rain`, `snow`, `storm`) to pixel-art string arrays using `.` (transparent), `w`/`#` (`text`), `a` (`accent`), `y` (`warn`), `g` (`ok`), `r` (`low`), `m` (`muted`), `o` (`alarm`), `b` (`background`).

---

## 4. Hard Safety Limits

- Maximum file size: **64 KB**
- Zero executable code — parsed strictly via `JSON.parse()`
- Strict `#rrggbb` validation on every color; strict allowlists on every enum; hard caps on `bitmapFont` (`12×12`, 128 glyphs) and `pictures` (`24×24`, 24 sprites)

# Creating Themes for Callback Lights (API v1)

This guide explains how to build custom front-screen themes for the **Commodore Callback 8020** using the **Lights External Theme Hook (API v1)** — whether you are coding by hand or prompting an AI assistant (Gemini, Claude, ChatGPT).

A theme is a **single ES5 JavaScript file** (`my-theme.js`) that draws onto the phone's `128 × 160` pixel front screen using standard HTML5 Canvas 2D calls.

---

## 1. Quick Start

1. Copy [`ThemeTemplate.js`](ThemeTemplate.js) (or inspect one of the bundled themes in [`themes/`](themes/)).
2. Open [`docs/index.html`](docs/index.html) in any desktop browser (or the hosted GitHub Pages previewer) and drop or paste your `.js` file to preview all **13 screens live** and check for QtQuick 2.6 ES5 issues.
3. Copy your `.js` file onto your Callback 8020 into either:
   - `/home/defaultuser/.local/share/callback-lights/themes/` (native Sailfish), or
   - `/home/defaultuser/android_storage/LightsThemes/` (accessible over USB MTP and Android file managers).
4. Open the **Lights Themes** app on the phone, pull down to **Reload Themes**, preview it, and tap **Apply**.

---

## 2. Hard Rules (QtQuick 2.6 Compatibility)

The front screen runs inside Sailfish OS's home screen (`lipstick`) on **QtQuick 2.6 (Qt 5.6 V4 JS engine)**. Follow these rules strictly or your theme will fail to load:

- **Strict ES5 only**:
  - Use `var` — **never** `let` or `const`.
  - Use `function(...) { ... }` — **never** arrow functions `=>`.
  - Use string concatenation `"a" + b` — **never** template literals `` `a ${b}` ``.
  - No `class`, destructuring, default parameter values, spread `...`, `for...of`, `startsWith`/`endsWith`/`includes`, `Object.values`, or `padStart`.
  - Use `.indexOf(...) >= 0` instead of `.includes(...)`, and `.slice(...)` instead of `.startsWith(...)`.
- **Canvas size**: Always `128 × 160` pixels (`0..127` x, `0..159` y).
- **Canvas 2D subset**:
  - Supported: `fillRect`, `strokeRect`, `clearRect`, `beginPath`, `closePath`, `moveTo`, `lineTo`, `quadraticCurveTo`, `bezierCurveTo`, `arc`, `fill`, `stroke`, `save`, `restore`, `translate`, `rotate`, `scale`, `fillText`, `measureText`, `lineWidth`, `lineCap`, `lineJoin`, `fillStyle`, `strokeStyle`, `font`, `textAlign`, `textBaseline`, `globalAlpha`.
  - Available fonts on the Callback 8020: `"sans-serif"`, `"monospace"`, and `"serif"` (e.g. `"bold 24px sans-serif"` or `"10px monospace"`). Do **not** rely on custom web fonts; for pixel/retro aesthetics, draw bitmap glyphs with `fillRect` (see `themes/c64.js`).
  - Avoid `ctx.roundRect(...)` (not in Qt 5.6) — use `D.roundRect(ctx, x, y, w, h, r)` instead.
  - Avoid `shadowBlur` / `shadowColor` (slow or ignored on QtQuick Canvas) — layer translucent shapes/strokes if you want a glow effect.
- **No module boilerplate**: Do **not** include `.pragma library`, `module.exports`, or `export default`. The loader executes your file with a single injected `theme` object:
  ```js
  var theme = {};
  (new Function("theme", source))(theme);
  ```

---

## 3. File Structure & Metadata

```js
theme.api = 1
theme.id = "my-theme"
theme.name = "My Theme"
theme.author = "Your Name"
theme.version = "1.0"
theme.description = "One-line description shown in the Lights Themes app."

// Private helpers & palette stay inside the file's closure (never leak globally)
var BG = "#000000"
var ACCENT = "#58f0e0"

// Assign any subset of the 11 draw callbacks below.
// Any callback you omit automatically falls back to built-in Dots!
theme.face = function(ctx, D, time, level, colon, signs) {
    // Draw 128 x 160 clock face...
}
```

### Safety & Fallback Guarantees
- Every callback is wrapped by Lights in `ctx.save()` / `ctx.restore()` and `try/catch`.
- If a callback throws a runtime error, Lights reports it to `/apps/lights-themes/status` (visible in the Lights Themes app) and draws built-in **Dots** for that frame so the front screen never freezes or crashes.
- You can implement **just `theme.face`** to start, test it immediately, and add the remaining screens one by one.

---

## 4. The 11 Draw Callbacks

Every callback receives `(ctx, D, ...)` where `ctx` is the `128 × 160` Canvas 2D context and `D` is the shared helper library.

### 1. `theme.face(ctx, D, time, level, colon, signs)`
Idle clock screen.
- `time`: JS `Date` object. Use `D.hour(time.getHours())` (respects 12h/24h setting) and `D.two(time.getMinutes())`, or `D.clock(time)` and `D.day(time)`.
- `level`: Battery percentage `0..100`, or `-1` if not yet known at boot.
- `colon`: `boolean` toggling every 1 second while the cover is lit.
- `signs`: `null` when the user turned off signal/Wi-Fi ("Plain" mode), or an object:
  - `signs.mobile`: `"bars"`, `"none"` (No SIM), `"plane"` (Flight mode), or `""`
  - `signs.bars`: `0..5`
  - `signs.kind`: `"5G"`, `"LTE"`, `"3G"`, `"2G"`, or `""`
  - `signs.wifi`: `0..3` (`0` = off/disconnected)

### 2. `theme.charge(ctx, D, time, level, t)`
Charging screen (animated at ~15 fps while `level < 100`).
- `time`: `Date`
- `level`: `0..100` (or `-1`)
- `t`: elapsed seconds (`Number`, continuously increasing) for smooth animation.

### 3. `theme.battery(ctx, D, time, level)`
Low-battery warning screen (`level <= 15` and not charging).
- `time`: `Date`
- `level`: `0..15`

### 4. `theme.callBig(ctx, D, time, line, blink)`
Incoming cellular call when the caller's name/number is short.
- `time`: `Date`
- `line`: caller name or number string (e.g. `"Mom"`)
- `blink`: `boolean` toggling every 1 second while ringing.

### 5. `theme.news(ctx, D, kind, time, lines, from, many, tint, blink, app)`
Notification card for messages, missed calls, and app/long incoming calls.
- `kind`: `"message"`, `"missed"`, or `"call"`
- `time`: `Date`
- `lines`: `{ group, who, room, rawGroup, rawWho, rawApp }` — prefer `lines.rawGroup` / `lines.rawWho` for clean mixed-case text!
- `from`: `number` (scroll line offset for very long names)
- `many`: `string` count badge (e.g. `"3"`) or `""`
- `tint`: hex color string for the app (e.g. `"#25d366"` for WhatsApp)
- `blink`: `boolean` (toggles every 1s for incoming calls)
- `app`: app name string (e.g. `"WhatsApp"`, `"Signal"`, `"Telegram"`, or `""` for SMS)

### 6. `theme.textPage(ctx, D, time, letter, part, age, tint, app)`
Message body view (single message or multi-message chat stack).
- `time`: `Date`
- `letter`: `{ head, who, lines, parts, rawGroup, rawWho, rawBody, rawList, rawApp }`
  - `letter.rawList`: array of strings when multiple messages arrived in the same chat (oldest first), or `null` for a single message. Use `D.wrapMessages(ctx, letter.rawList, maxW, perPage, 3)` to lay them out cleanly!
  - `letter.rawBody`: latest message text string.
  - `letter.parts`: total number of pages (`1..3`).
- `part`: current zero-based page index (`0 .. letter.parts - 1`).
- `age`: localized relative time string (e.g. `"NOW"`, `"2 MIN AGO"`, `"1 H AGO"`).
- `tint`: app color hex string.
- `app`: app name string (or `""` for SMS).

### 7. `theme.clear(ctx, D, lines, done, rest)`
Confirmation prompt when dismissing a message/missed call with volume down.
- `lines`: `{ group, who, rawGroup, rawWho, rawApp }`
- `done`: `boolean` — `false` while asking `CLEAR?` (`- YES` / `+ NO`), `true` once `CLEARED`.
- `rest`: `number` from `1.0` down to `0.0` representing remaining confirmation time (or `undefined`).

### 8. `theme.music(ctx, D, time, lines, from, skip, loud, most, mode, playing)`
Now-playing screen.
- `time`: `Date`
- `lines`: `{ song, band, room, rawSong, rawArtist }` — use `D.cleanSong(lines.rawSong, lines.rawArtist)` and `D.cleanBand(lines.rawArtist)` for clean mixed-case titles!
- `from`: scroll line offset
- `skip`: `-1` (prev/back just pressed), `1` (next/fwd just pressed), or `0`
- `loud`: current volume `0..most` when volume bar is active, or `-1`
- `most`: max volume steps (e.g. `15`)
- `mode`: `"track"`, `"seek"`, `"pause"`, or `"volume"`
- `playing`: `boolean` (`false` when paused)

### 9. `theme.weather(ctx, D, weather, step)`
Weather forecast screen (animated 4× per second).
- `weather`: `{ city, here, now, code, day, high, low }`
  - `city`: city name string
  - `here`: `boolean` (`true` if found via My Location)
  - `now`, `high`, `low`: integer temperatures (already in °C or °F per user settings)
  - `code`: WMO weather code — call `D.sky(weather.code)` to get `"clear"`, `"partly"`, `"cloud"`, `"fog"`, `"rain"`, `"snow"`, or `"storm"`
  - `day`: `boolean` (`true` = daytime, `false` = night)
- `step`: integer incrementing 4×/second for rain/snow/sun animations.

### 10. `theme.alarm(ctx, D, hour, minute, below, ringing)`
Upcoming or ringing alarm.
- `hour`, `minute`: integers (`0..23`, `0..59`) — format with `D.hour(hour)` and `D.two(minute)`
- `below`: label string (e.g. `"ALARM"`, `"SNOOZE"`, `"MON"`, `"TOMORROW"`) — localize with `D.tr(below)`
- `ringing`: `boolean` (toggles every 1s while alarm is ringing)

### 11. `theme.countdown(ctx, D, seconds)`
Countdown shown when closing the phone during "Try lights".
- `seconds`: integer `10..1`

---

## 5. Shared Helpers Reference (`D`)

| Category | Members on `D` |
|---|---|
| **API & Colors** | `api` (`1`), `WHITE`, `GREY`, `LOW`, `WARM`, `BLUE`, `CORAL`, `YELLOW`, `GREEN`, `AMBER` |
| **Time & i18n** | `tr(s)`, `day(date)`, `two(n)`, `hour(h)`, `clock(date)`, `twelve` (bool), `ago(when, now)` |
| **Canvas & Text** | `roundRect(ctx, x, y, w, h, r)`, `ellipsis(ctx, text, maxW)`, `wrapText(ctx, text, maxW, maxLines)`, `wrapMessages(ctx, list, maxW, perPage, maxPages)` |
| **String Cleaning** | `plain(number)`, `twoLines(number)`, `latin(s)`, `readable(s)`, `cleanBand(artist)`, `cleanSong(song, artist)`, `cleanWho(kind, name, app)`, `sky(wmoCode)` |
| **App Icons & Emojis** | `SIGNS`, `sign(app)`, `appKey(app)`, `drawSign(ctx, app, x, y, scale, tint)`, `EMOJI`, `TINTS`, `emoji(ch)`, `said(text)` |
| **Dots Primitives** | `board(ctx)`, `dot(ctx, c, r)`, `dots(ctx, set, s, c, r, color)`, `dotsMid(...)`, `picture(...)`, `word(s)`, `fine(...)`, `fineOn(...)`, `glow(rgb, k)`, `BIG`, `SMALL`, `BOLT` |

---

## 6. Prompting an AI to Build a Theme

Paste `THEME_GUIDE.md` (and optionally `ThemeTemplate.js`) into your AI chat and prompt something like:

> Using the attached `THEME_GUIDE.md`, create a complete Lights API v1 theme `.js` file with a **Game Boy DMG-01 olive-green LCD** aesthetic (4 authentic DMG green shades, pixel borders, chunky pixel clock, battery LED indicator). Follow all QtQuick 2.6 ES5 rules strictly (`var`, no `let`/`const`/arrow functions/template literals) and implement all 11 draw callbacks.

Then drop the generated `.js` file into the browser previewer (`docs/index.html`) to inspect all 13 screens, tweak with the AI until it looks great, and copy it to your Callback 8020!

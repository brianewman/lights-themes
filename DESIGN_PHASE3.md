# External Data-Only JSON Themes — Phase 3 Extension (Declarative Animations & Expressive Primitives)

Extension to [DESIGN.md](./DESIGN.md) covering bounded declarative animations, sprites, particles, and expressive layout primitives (`capabilities = "colors,scenes,anim"`).

---

## 1. Overview & Goals

Phase 1 (`colors`) and Phase 2 (`colors,scenes`) in [DESIGN.md](./DESIGN.md) keep the front screen static (apart from Dots' built-in 1 Hz colon blink, charging pulse, and weather tick). Phase 3 extends the same **100% pure JSON, zero-code** architecture so themes can express rich animated scenes — retro arcade chases, continuous reef aquariums, multi-skit animated vignettes, and orbital launch HUDs — while preserving every safety and maintainability guarantee of Phases 1 and 2:

1. **Zero executable code.** Animations are pure closed-form functions of time `t` (`path` interpolation, periodic waves, frame-index modulo, hash-based particle positions). There are no scripts, no callbacks, no expressions, and no mutable per-frame physics state.
2. **Zero new QML timers.** Phase 3 plugs directly into `Main.qml`'s existing single animation clock (`running: root.lit && !!root.shown && !!root.shown.moving`), which stops completely when the cover is dark (`!lit`) or when a static Phase 1/2 theme (`fps: 0`) is active.
3. **Hard-capped CPU, memory, and frame rate.** Frame rate is clamped to `<= 10 fps`, particles to `<= 16` per emitter, elements to `<= 64` per screen, and pixel pictures to `<= 64 × 64`.
4. **Full backwards compatibility.** The `dconf` contract stays on `api: "json-1"`, with `/apps/lights-themes/capabilities` advertising `"colors,scenes,anim"`. Phase 1 palettes and Phase 2 themes render identically with zero extra redraws (`animFps === 0`), and Phase 3 themes still degrade gracefully to static Phase 2 scenes (or Phase 1 palettes) on older helpers.
5. **Zero Android APK or New Year impact.** `lights.apk` (`src/`), `helper/keys.c`, and `lights-helper.spec` remain untouched, and `DotsNewYear.qml` continues to display January 1 greetings normally when any Phase 3 theme is active.

**Live browser previewer (runs the same `Draw.js` + `ThemeRender.js`, including all Phase 3 themes):**  
https://brianewman.github.io/lights-themes/

---

## 2. Scope & Delta Over Phase 2

All Phase 3 additions stay strictly inside `helper/front/`:

| File | Delta over Phase 2 | Summary |
| :--- | :--- | :--- |
| **`helper/front/ThemeRender.js`** | `+392` net lines (`1,110 → 1,502`) | Declarative `anim` evaluator (`path`, tracks, `show`), `sprite`, `particles`, `grid`, `meter`, pixel `palette`/`remap`, 90° `rot`/`flipX`/`flipY`, `skits`, global `day`/`night` & live weather flags/vars across all 11 screens, proportional bitmap fonts, inline built-in emojis, `vcenter`, `scroll`, zero-shift blinking colon. |
| **`helper/front/Draw.js`** | `+~92` lines | `THEME_MAX_BYTES = 131072`, `themeFps()`, `setWake()`, `setNight()`, `setWeather()`, and built-in 35-emoji bridge (`mapEmojis`, `emojiLookup`, `drawEmoji` with `rot`/`flipX`/`flipY`, `isEmojiPua`). |
| **`helper/front/Main.qml`** | `+~8` lines | Advertises `capabilities = "colors,scenes,anim"`, increments `wakeCount` on each cover wake (`D.setWake(wakeCount)`), and pushes primary forecast `weather[0]` (`D.setWeather(...)` + `D.setNight(...)`) so all screens stay synced to live weather and local sunrise/sunset. |
| **`helper/front/Dots.qml`**, **`DotsCharge.qml`**, **`DotsWeather.qml`**, **`DotsMusic.qml`**, **`DotPage.qml`**, **`DotsAlarm.qml`**, **`DotsClear.qml`**, **`DotsTry.qml`** | `+~36` lines total | Exposes `animFps: D.themeFps()` and `frame: Math.floor(t * animFps)` so `Main.qml`'s existing `moving` timer repaints every animated screen (`DotsText.qml` stays calm and static for unobstructed message reading). |
| **Android app (`src/`), `helper/keys.c`, `DotsNewYear.qml`** | `0` functional lines | Unchanged (`DotsNewYear.qml` accepts `property int theme: 0` for loader parity). |

```mermaid
flowchart LR
    Lit["Main.qml<br/>lit && shown.moving"] -->|single Timer updates t| Page["Active Dots*.qml<br/>frame = floor(t * animFps)"]
    Weather["Main.qml weather[0]"] -->|D.setWeather & D.setNight| Draw["Draw.js"]
    Wake["Main.qml onLitChanged"] -->|D.setWake| Draw
    Page -->|onFrameChanged -> requestPaint| Draw
    Draw -->|stateless f(t, wake, wallT, nightHint)| TR["ThemeRender.js<br/>bounded pure evaluator"]
    TR -->|Canvas 2D| Panel["128 x 160 Front Screen"]
```

---

## 3. Helper & QML Architecture Changes

### 3.1 Single `lit`-Gated Animation Clock (Zero New Timers)
In stock Lights, `Main.qml` already drives a single shared `Timer` whenever `root.lit && !!root.shown && !!root.shown.moving` is true, advancing `root.t` (elapsed seconds since the current page appeared).

Phase 3 reuses this mechanism with three lines per animated page (`Dots.qml`, `DotsCharge.qml`, `DotsWeather.qml`, `DotsMusic.qml`, and `DotPage.qml` for `kind === "message"`):

```qml
readonly property int animFps: { theme; return D.themeFps() }
readonly property bool moving: /* existing condition || */ animFps > 0
readonly property int frame: animFps > 0 ? Math.floor(t * animFps) : 0
onFrameChanged: if (animFps > 0) board.requestPaint()
```

- When a built-in Dots, Phase 1, or Phase 2 theme is active, `animFps` is `0`, `moving` behaves identically to stock Lights, and `onFrameChanged` never fires.
- When the cover closes or times out (`lit === false`), `Main.qml`'s timer stops immediately — zero background wakeups.
- `DotsWeather.qml` advances `step: Math.floor(t * Math.max(4, animFps))` and passes `t` through to `D.weather(...)`.

### 3.2 Global Live Weather & Sunrise/Sunset Sync
In `Main.qml`:
```qml
onWeatherChanged: {
    var w0 = weather.length > 0 ? weather[0] : null
    D.setWeather(w0)
    D.setNight(w0 ? !w0.day : null)
    themeRev++
}
```
When weather is configured, `ThemeRender.js` propagates the primary city's live conditions (`weather[0]`) into `baseState(...)` for **all 11 screens** (Clock, Charging, Music, Messages, Alarm, etc.):
- `day` / `night` reflect Open-Meteo's actual local sunrise/sunset (`weather[0].day`), falling back to `hour < 6 || hour >= 20` if weather is off.
- All weather condition flags (`weather`, `clear`, `partly`, `cloud`, `fog`, `rain`, `snow`, `storm`, `cloudy`, `wet`), weather text variables (`{temp}`, `{high}`, `{low}`, `{sky}`, `{skyCode2}`, `{city}`), and `{ type: "sky" }` work on **any** screen — so a Clock or Charging screen can show overcast skies, raindrops, lightning, snowfall, fog, or even a mini current-temperature readout (`when: "weather"`).
- When weather is turned off (`weather[0] === null`), `flags.weather` is `false`, `flags.clear` defaults to `true`, and all adverse-weather flags (`cloudy`, `wet`, `rain`, `snow`, `storm`, `fog`, `partly`, `cloud`) are `false` — ensuring themes gracefully show their calm default scene.
- On the dedicated `DotsWeather.qml` page itself, each city page still uses its own `w` object (`w.day`, `w.code`, etc.) so multi-city forecasts in different timezones remain independent.

### 3.3 Wake Counter & Skits
`Main.qml` increments `wakeCount` each time `lit` transitions to `true` and passes it to `D.setWake(wakeCount)`. Themes that define `"skits": N` automatically cycle `st.skit = wakeCount % N` (or `minutes % N` when `"skitBy": "minute"`), allowing different mini-scenes across wakes without needing any persistent storage or randomness.

### 3.4 Built-In Dots Emoji Reuse (`Draw.js`)
Lights (`v2.3.2+`) already embeds 35 crisp `9 × 9` pixel emojis (`D.EMOJI` + `D.TINTS`) mapped to Private Use Area codepoints (`0xE000+`). Rather than forcing theme authors to duplicate emoji pixel arrays in JSON, `Draw.js` exposes four tiny helpers to `ThemeRender.js`:
- `mapEmojis(text)` — maps UTF-8 emoji sequences to PUA codepoints while preserving mixed-case text for proportional/sans themes.
- `emojiLookup(spec)` — resolves a UTF-8 emoji or PUA codepoint to its `9 × 9` pixel rows.
- `isEmojiPua(code)` — identifies PUA emoji codepoints (`0xE000..0xE07F`).
- `drawEmoji(ctx, spec, cx, cy, scale, centered, colorOverride, opts)` — draws any built-in emoji at integer scale (`1..4`) with optional solid tint and pixel-exact `rot` (`0|90|180|270`) + `flipX`/`flipY`.

---

## 4. Security Model & Resource Bounds

Phase 3 retains every security invariant from [DESIGN.md §6](./DESIGN.md#6-security-model--resource-bounds):
- **Allowlist:** Upstream PRs must keep the Sailfish-only directory allowlist (`/usr/share/callback-lights-themes/themes/` and `/home/defaultuser/.local/share/callback-lights/themes/`), excluding `android_storage/LightsThemes/` so untrusted Android apps cannot plant oversized files before `XMLHttpRequest` reads them. *(Local dev builds may temporarily allow `android_storage` for side-loading tests, stripped before upstream submission.)*
- **Zero code evaluation:** All animation values come from `evalAnim`, `evalPath`, `evalTrack`, `evalShow`, and `drawParticlesEl` using fixed arithmetic (`%`, `Math.sin`, linear interpolation). No expressions, no regexes from JSON, no recursion, no external asset loading.
- **Stateless per-frame evaluation:** Every frame is a pure function of `(T, st)` — there is no particle array allocation, no accumulating drift, and no memory growth over time.

### Phase 2 vs. Phase 3 Hard Caps

| Resource | Phase 2 Cap | Phase 3 Cap | Rationale |
| :--- | :---: | :---: | :--- |
| JSON file size (`THEME_MAX_BYTES`) | `64 KB` | `128 KB` (`131072` B) | Accommodates multi-frame sprites & skits (all 4 reference Phase 3 themes are `25–52 KB`). |
| Elements per screen (`MAX_ELEMENTS`) | `48` | `64` | Layered scenes (sky, island/reef, animated actors, HUD). |
| Custom pixel pictures (`MAX_PICTURES`) | `24` | `64` | Multiple animation frames (`pac1`, `pac2`, fish frames, weather props). |
| Pixel picture dimension (`MAX_PIC_DIM`) | `24 × 24` | `64 × 64` | Scenic backdrops (island silhouette, launchpad, horizon sprites). |
| Custom palette symbols (`MAX_PALETTE`) | — | `64` | Single-character color keys for multi-color pixel art. |
| Animation frame rate (`MAX_FPS`) | `0` | `10` fps | Smooth pixel animation with low CPU/battery draw. |
| Particles per emitter (`MAX_PARTICLES`) | — | `16` | Bubbles, snow, rain, starfields, musical notes. |
| Skits (`skits`) | — | `16` | Distinct scene variations cycled by wake or minute. |
| Grid step (`stepX` / `stepY`) | — | `>= 3` px | Prevents degenerate 1 px full-screen loops. |
| Fonts / Glyphs / Glyph dim | `4` / `128` / `12×12` | Unchanged | Same as Phase 2. |

**Worst-case per-frame budget:** Even at maximum caps, every loop in `ThemeRender.js` has a fixed compile-time upper bound and finishes in a few milliseconds on the Callback 8020's CPU, throttled to at most 10 frames/second while `lit === true`.

---

## 5. Phase 3 JSON Schema Extensions

All Phase 3 keys are **optional** additions to the Phase 2 schema in [DESIGN.md §8](./DESIGN.md#8-phase-2-json-schema-reference).

### 5.1 Top-Level Keys

```json
{
  "version": 1,
  "fps": 6,
  "clock": "wake",
  "skits": 4,
  "skitBy": "wake",
  "palette": {
    "s": "#e8c47a",
    "k": "#11161c",
    "w": "$text"
  }
}
```

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `fps` | integer `0..10` | `0` | Target repaint rate while the front screen is lit. `0` = static (Phase 2 cadence). |
| `clock` | `"wake"` \| `"wall"` | `"wake"` | `"wake"` uses `t` (seconds since page appeared, great for skits/chases); `"wall"` uses `(Date.now() / 1000) % 86400` so scenes like an aquarium flow continuously across wakes without resetting. |
| `skits` | integer `0..16` | `0` | Number of rotating mini-scene slots (`0..skits-1`). |
| `skitBy` | `"wake"` \| `"minute"` | `"wake"` | Advance `st.skit` on each cover wake (`wakeCount % skits`) or each minute (`minutes % skits`). |
| `palette` | `{ "<ch>": "#rrggbb" \| "$token" }` | `{}` | Up to 64 single-character pixel color definitions shared by all `pictures` and `sprite` elements (extends the built-in `# w a c y g r m o b` symbols). |

### 5.2 Per-Element Animation, Visibility, Transforms & Remapping

Any element (`rect`, `circle`, `text`, `icon`, `sprite`, `grid`, `meter`) supports:

| Property | Type | Description |
| :--- | :--- | :--- |
| `skit` | `number` or `number[]` | Element only draws when `st.skit` matches (e.g., `"skit": 2` or `"skit": [0, 3]`). |
| `flipX`, `flipY` | `boolean` | Pixel-exact horizontal/vertical mirroring (`icon` picture/emoji, `sprite`). |
| `rot` | `0 \| 90 \| 180 \| 270` | Pixel-exact clockwise 90° rotation (`icon` picture/emoji, `sprite`) — zero subpixel blur. |
| `remap` | `{ "<ch>": "#rrggbb" \| "$token" }` | Per-instance pixel color override (e.g., reuse one ghost picture as Blinky/Pinky/Inky/Clyde without duplicating pixel arrays). |
| `anim` | `object` | Declarative animation block evaluated purely from `animTime(T, st)`. |

#### `anim` Object Structure
```json
"anim": {
  "cycle": 12,
  "show": [[0, 4.5], [8, 12]],
  "autoRotate": true,
  "autoFlipX": false,
  "path": [
    [0, 14, 124],
    [4, 114, 124],
    [6, 114, 142],
    [10, 14, 142],
    [12, 14, 124]
  ],
  "x": { "from": 10, "to": 118, "period": 9, "phase": 0.25, "mode": "pingpong", "autoFlipX": true },
  "y": { "from": -3, "to": 3, "period": 2.4, "mode": "sin", "relative": true },
  "alpha": { "from": 0.2, "to": 1.0, "period": 1.5, "mode": "sin" }
}
```

- **`cycle`** (`>= 0.1` s, default `10`): Loop period for `ct = t % cycle` used by `show` and `path`.
- **`show`**: Single `[start, end]` or array of `[[start, end], ...]` intervals within `cycle` during which the element is visible (ideal for disappearing pellets, intermittent lightning, or passing ships).
- **`path`**: Keyframe array of `[time, x, y, flipX?, frameSet?]`. Linearly interpolates `(x, y)` between keyframes.
  - **`autoRotate: true`**: Automatically snaps `rot` to `0 / 90 / 180 / 270` along the dominant segment velocity `(dx, dy)` (e.g., a character facing right/down/left/up around a 2D maze).
  - **`autoFlipX: true`**: Automatically sets `flipX` when moving left (`dx < 0`).
  - **`frameSet`** (optional 5th tuple item): Switches a `sprite` element's active animation clip per path segment (e.g., `"walk"`, `"wave"`, `"fish"`).
- **`x`, `y`, `alpha` tracks**: Independent oscillators with `{ from, to, period, phase?, mode?, relative?, autoFlipX?, invertFlip? }`:
  - `mode`: `"loop"` (sawtooth wrap), `"pingpong"` (back-and-forth), `"sin"` (smooth sine wave), `"blink"` (50% duty square wave).
  - `relative: true`: Adds track output as an offset to base/path coordinates (e.g., adding gentle vertical bobbing on top of horizontal swimming).

### 5.3 New Declarative Element Primitives

Phase 3 adds **4 new primitives** (bringing the total from 10 to 14):

| `type` | Purpose | Key Properties |
| :--- | :--- | :--- |
| `sprite` | Animated pixel-art actor referencing `pictures` | `x, y, frames: ["f1","f2"], frameSets?: { "walk": [...] }, fps?, phase?, scale? (1..4), centered?, flipX?, flipY?, rot?, remap?, anim?` |
| `particles` | Closed-form deterministic particle field (no state) | `x, y, w, h, count (1..16), vx?, vy?, sway?, size? (1..6), seed?, shape? ("circle"\|"ring"\|"square"), color?` |
| `grid` | Tiled pixel/dot background pattern | `x, y, w, h, step? \| stepX?/stepY? (>= 3), size?, shape? ("square"\|"circle"), color?, alpha?` |
| `meter` | Masked pixel-art or emoji fill gauge (e.g., charging rocket/heart/bolt) | `cx/cy (or x/y), picture? \| emoji?, value ("level"\|"rest"\|"volume"\|"countdown"), dir? ("up"\|"down"\|"right"\|"left"), scale? (1..4), centered?, onColor?, offColor?, pulse?, pulseColor?, preserveColors?` |

### 5.4 Expressive Enhancements to Existing Primitives

1. **Built-in Emoji `icon` kind:** `{ "type": "icon", "kind": "emoji", "emoji": "🚀", "cx": 64, "cy": 72, "scale": 2, "rot": 90, "flipY": true }` renders any of Dots' 35 built-in `9 × 9` pixel emojis with optional solid `color`, `rot`, `flipX`, `flipY`, and `anim`.
2. **Inline Emojis in `text` & `messages`:** Setting `"emojis": true` on a `text` or `messages` element maps UTF-8 emojis (and group chat emoji prefixes like `🍟: Ana`) to inline `9 × 9` pixel emojis in `sans`, `mono`, and `bitmap` fonts, with width-aware `layoutMessages` wrapping.
3. **Proportional JSON Bitmap Fonts:** Setting `"proportional": true` on an entry in `fonts` measures each glyph by its own row string length (`glyph[0].length`) instead of fixed `font.width`, allowing narrow glyphs like `1`, `I`, `:`, `.` to pack naturally like Dots' own pixel font.
4. **Vertical Centering (`vcenter: true`) on multi-line `text`:** Centers wrapped `maxLines > 1` blocks vertically around `y` instead of expanding downward from `y`, preventing 1-line vs. 3-line titles from shifting off-center.
5. **Long-Title Line Scrolling (`scroll: true`) on multi-line `text`:** Reuses `Main.qml`'s existing `from` counter (2-second cadence on `music` and `news` pages) to scroll wrapped lines exceeding `maxLines` rather than truncating them permanently.
6. **Zero-Shift Blinking Colon (`\u0001` sentinel):** On `face`, `st.vars.sep` uses `":"` when lit and internal sentinel `"\u0001"` when blinked off. Both `drawInlineText` (`sans`/`mono`) and `drawBitmapText` (proportional `bitmap`) reserve the exact pixel advance width (and kerning) of `":"` without painting it, eliminating horizontal digit jitter on proportional clocks.

### 5.5 Additional Screen Condition Flags (`when`) & Variables

| Scope | New Flags & Vars | Source |
| :--- | :--- | :--- |
| **All 11 screens** | Flags: `day`, `night`, `weather`, `clear`, `partly`, `cloud`, `fog`, `rain`, `snow`, `storm`, `cloudy`, `wet`, `here`, `city`<br/>Vars: `{temp}`, `{high}`, `{low}`, `{sky}`, `{skyCode2}`, `{city}`, `{cityMark}`, `{cityDot}` (plus `{ type: "sky" }` primitive) | Synced to primary city `weather[0]` via `D.setWeather(...)` / `D.setNight(...)`. When weather is off: `weather = false`, `clear = true`, all adverse flags `false`, and `day`/`night` fall back to `hour < 6 \|\| hour >= 20`. |
| **`weather` page** | Same flags & vars, bound to that specific city page's `w` | Keeps multi-city weather pages in different timezones/conditions independent of `weather[0]`. |

---

## 6. Proof of Expressiveness (6 Reference Themes)

All six animated themes run on the exact theme-agnostic engine above with zero theme-specific code in Lights:

| Theme | File Size | `fps` / `clock` | Key Phase 3 Features Exercised |
| :--- | :---: | :---: | :--- |
| **Waka-Waka** (`waka-waka.json`) | `32 KB` | `8 fps` / `wake` | `autoRotate` 4-way maze chase, `show` disappearing pellets, `remap` ghost colors from 1 sprite, `skits: 2` (chase vs. power-pellet blue ghosts), subtle maze `grid`, `vcenter`/`scroll`/`emojis`. |
| **Aquarium** (`aquarium.json`) | `25 KB` | `6 fps` / `wall` | Continuous wall-clock reef tank, 4 `pingpong` + `autoFlipX` + `sin` bobbing fish, swaying kelp sprites, rising `ring` bubble `particles`, `day`/`night` lighting shift, `vcenter`/`scroll`/`emojis`. |
| **Castaway** (`castaway.json`) | `55 KB` | `4 fps` / `wake` | Multi-skit desert island (`skits: 4`: fishing, shark, coconut nap, passing ship) with **live weather-responsive Clock** (overcast/storm sky & ocean, clouds, rain, lightning, fog, snow-covered island + snowfall, windblown palm), `day`/`night` synced to real sunrise/sunset, dancing Music mode with floating notes + occasional unnoticed rescue ship (`skit: 2`), message-in-a-bottle alert, full 14-state `day`/`night` × weather island scenes. |
| **Orbital** (`orbital.json`) | `32 KB` | `8 fps` / `wake` | Showcase of Phase 3.1 additions: `grid` starfield, proportional 5×7 `hud` bitmap font, rotated horizontal rocket + trailing flame (`rot: 90`/`270`), vertical launch & charging exhaust (`flipY: true`), `meter` rocket/heart fill gauges, `vcenter`/`scroll`/inline `emojis`. |
| **Alley Cat** (`alley-cat.json`) | `61 KB` | `6 fps` / `wake` | Original comedy/drama rooftop tabby with 4 slapstick Clock skits (pigeon heist, yarn chaos, mouse chimney taunt, seagull fishbone drop), 2 animated message-delivery skits (carrier pigeon & mail mouse), boombox party Music with `remap` tuxedo neighbor cat, heart `meter` charging nap, empty-bowl low battery, startled-cat alarm, live rooftop weather on Clock & Weather, and calm unobstructed `textPage`. |
| **Tower Wizard** (`tower-wizard.json`) | `54 KB` | `6 fps` / `wake` | Original bumbling wizard with 4 spell-mishap Clock skits (frog potion explosion, runaway broom, upside-down `flipY` levitation, midnight owl thief), 2 message skits (owl post & crystal ball), wand-conducting Music, mana-flask `meter` charging, hat-popping Alarm, live Gothic-window weather on Clock & Weather, and clean spellbook `textPage`. |

---

## 7. Reviewer Notes & Trade-Offs

1. **File size cap (`64 KB` vs `128 KB`):**
   - `THEME_MAX_BYTES` was raised from `64 KB` to `128 KB` for Phase 3 headroom, though even the largest reference theme (`castaway.json` with 4 clock skits, live weather-responsive clock, music dance, bottle alert, and 14-state island weather) is **`55 KB`**. Keeping `64 KB` (or `96 KB`) is viable if a tighter bound is preferred.
2. **Modular incremental adoption:**
   - Phase 3 is additive on top of Phase 2. If upstream prefers smaller reviewable PRs, the Phase 3 delta naturally splits into two clean commits:
     - **Commit 3A (Core Animation Engine):** `fps`, `clock`, `skits`, `palette`/`remap`, `rot`/`flipX`/`flipY`, `anim`, `sprite`, `particles`, `day`/`night` & weather flags, and QML `animFps` hookup.
     - **Commit 3B (Expressive Primitives & Polish):** `grid`, `meter`, proportional bitmap fonts, built-in 35-emoji bridge, `vcenter`, `scroll`, and `\u0001` zero-shift colon.
3. **Battery & thermal impact:**
   - Because the Callback 8020 front screen only stays lit for ~10 seconds per glance (and `Main.qml`'s timer halts completely when `!lit`), running a `4–8 fps` bounded 2D Canvas during those brief wakes has negligible impact on daily battery life while keeping the cover screen crisp and responsive.
4. **Upstream path allowlist:**
   - As established in [DESIGN.md §6](./DESIGN.md#6-security-model--resource-bounds), any upstream Phase 3 PR should keep `allowedThemePath()` restricted strictly to `/usr/share/callback-lights-themes/themes/` and `/home/defaultuser/.local/share/callback-lights/themes/`.

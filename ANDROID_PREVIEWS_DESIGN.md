# Themed Front-Screen Previews in the Lights Android App

Design specification and implementation guide for displaying active external-theme previews inside the **Lights** Android app (`lights.apk`) without duplicating the front-screen renderer in Java or adding runtime overhead.

---

## 1. Background & Problem

Today, the Lights Android app does not run `Draw.js` or `ThemeRender.js`. Instead:

1. At build time, `dev/front-preview.js` executes `helper/front/Draw.js` in Node.js to pre-render static `128 × 160` PNGs into `assets/front/` (with localized `-<code>.png` variants for pages containing text, plus `newyear-*.png` and `letters.png`).
2. In `src/app/callback/lights/Main.java`, `preview()` loads the matching PNG via `BitmapFactory.decodeStream(...)` and draws it onto the Android `Canvas` (optionally stamping the selected weather city on top with `word()` using `letters.png` tinted `#5ab9ff`).
3. Because Android runs inside Sailfish OS's **Android AppSupport** container, `lights.apk` cannot directly read Sailfish `dconf` (`/apps/lights-themes/*`) or Sailfish theme directories (`/usr/share/callback-lights-themes/`, `~/.local/share/callback-lights/themes/`). All cross-boundary state passes through the Sailfish helper daemon (`helper/callback-lights`), which writes small files into Android's private `files/events/` directory (`Events.java`).

As a result, even when a user selects an external JSON theme (Phase 1 palette, Phase 2 custom layout, or Phase 3 animated scene), the previews inside **Lights → Front screen**, **Messages**, and **Help ("What it shows")** always show unmodified built-in Dots.

---

## 2. Architecture Overview (Sailfish-Rendered PNG Mirror)

Instead of porting `ThemeRender.js` to Java or embedding a `WebView`/JS engine inside Android, **Sailfish already owns the exact `Draw.js` + `ThemeRender.js` renderer** and **Android already consumes static `128 × 160` PNGs**.

The cleanest solution connects the two through the existing `events/` bridge:

```mermaid
flowchart LR
    Picker["Lights Themes App (Sailfish QML)<br/>Offscreen 128 x 160 Canvas"] -->|saves 14 PNGs| Cache["~/.cache/callback-lights-themes/previews/"]
    Picker -->|writes path, rev, previewRev| Dconf["dconf<br/>/apps/lights-themes/*"]
    Dconf -->|watched in loop| Helper["helper/callback-lights<br/>(root daemon)"]
    Cache -->|validated copy via defaultuser| Helper
    Helper -->|atomic install + stamp| Events["Android files/events/<br/>previews/*.png + theme"]
    Events -->|FileObserver MOVED_TO| Android["Lights Android App<br/>Events.java & Main.java"]
    Android -->|fallback if missing| Assets["Built-in assets/front/*.png"]
```

### Why This Approach?

| Criterion | Sailfish PNG Mirror (This Design) | Java Pixel Color-Remap | JS/Java Renderer in Android |
| :--- | :--- | :--- | :--- |
| **Supports Phase 1 / 2 / 3** | **Yes — all phases, pixel-exact** | Phase 1 palettes only | Yes |
| **Renderer code duplication** | **Zero** (single source of truth in JS) | Low | High (Java port) or heavy (`WebView`) |
| **Android diff size** | **~35–45 lines** (`Events.java` + `Main.java`) | ~40 lines | ~1,000+ lines or `WebView` |
| **Android dependencies** | **None** (stays pure `javac` + `d8`) | None | Potential NDK/WebView overhead |
| **Android runtime cost** | **Zero** (same `BitmapFactory` path as today) | Per-pixel bitmap rewrite | High RAM/CPU on feature phone |
| **`lipstick` impact** | **Zero** (home screen is never involved) | Zero | Zero |
| **Graceful fallback** | **Automatic** (falls back to `assets/front/`) | Automatic | Needs error fallback |

---

## 3. Design Goals & Non-Goals

### Goals
1. **Zero `lipstick` involvement:** Preview generation runs inside the user-launched theme picker app (or an optional standalone helper), never inside the home-screen compositor.
2. **Tiny, reviewable Android diff:** Touch only `Events.java` and `Main.java` with no new permissions, no new dependencies, and no behavior change when no external theme is active.
3. **Strict privilege separation:** `helper/callback-lights` runs as `root` (`set -C`, `umask 022`) and must never trust symlinks, arbitrary filenames, or unbounded file sizes from `defaultuser`'s cache directory.
4. **Atomic updates:** Android must never display a mix of half-written PNGs from two different themes.
5. **Untouched New Year greetings:** `DotsNewYear.qml` is not themed by JSON themes, so `newyear-*.png` always stays on built-in `assets/front/`.

### Non-Goals
- Live animation inside the Android settings UI (static snapshots match how built-in Dots previews work today).
- Dynamically re-rendering a custom scene's Weather preview for every city as the user arrows through cities in Android (see Section 7.4 for handling the Weather city overlay).

---

## 4. Preview Set (Exact 14 Screen IDs)

`Main.java` requests the following screen names via `preview(c, y, name, city, on)`. Every name in this allowlist maps 1-to-1 to a `128 × 160` PNG:

| # | Filename (`<name>.png`) | Where Used in `Main.java` | Recommended Sample Content (mirrors `dev/front-preview.js`) |
| :-: | :--- | :--- | :--- |
| 1 | `clock.png` | Front screen (`Front screen`, `Signal, Wi-Fi`), Guide | `18:40`, `79%`, colon on, `mobile: "bars"`, `bars: 4`, `kind: "LTE"`, `wifi: 3` |
| 2 | `plain.png` | Front screen (when `Signal, Wi-Fi` = Hidden) | Same as `clock`, with `signal = null` |
| 3 | `message.png` | Front screen (`Messages`), Messages (`Apps: My apps`, `Names: Shown`), Guide | `D.news("message", ...)` — `"Mia"`, `"WhatsApp"`, `#22c55e`, count `"3"` |
| 4 | `text.png` | Front screen (`Messages`), Messages (`Message text: Shown / After a key`) | `D.textPage(...)` — `"Mia"`, localized `"Hi, I am there in 10 minutes. Coffee?"`, `7 MIN AGO`, `#22c55e`, `"WhatsApp"` |
| 5 | `hidden.png` | Messages (`Names: Hidden`) | `D.news("message", ...)` — `D.tr("New messages")`, `"WhatsApp"`, `#22c55e`, count `"3"` |
| 6 | `news.png` | Messages (`Apps: All`) | `D.news("message", ...)` — `"Daily News"`, `"Daily News"`, `#a8a8a8`, count `""` |
| 7 | `call.png` | Guide (`Calls`) | `D.news("call", ...)` or `D.callBig(...)` — `"Mia"`, `"WhatsApp"`, `#22c55e` |
| 8 | `music.png` | Front screen (`Music: Keys: track`), Guide | `D.music(..., mode="track", playing=true)` — `"Last Ninja 2"`, `"Matt Gray"` |
| 9 | `seek.png` | Front screen (`Music: Keys: seek`) | Same as `music`, `mode="seek"` |
| 10 | `pause.png` | Front screen (`Music: Keys: pause`) | Same as `music`, `mode="pause"` |
| 11 | `volume.png` | Front screen (`Music: Keys: volume`) | Same as `music`, `loud=7, maxLoud=11, mode="volume"` |
| 12 | `weather.png` | Front screen (`Weather`), Guide | `D.weather({ city, now: 8, code: 3, day: true, high: 9, low: 6 }, 0)` (see Section 7.4 on `city`) |
| 13 | `alarm.png` | Guide (`Alarm`) | `D.alarm(ctx, 7, 0, "ALARM", true)` |
| 14 | `charge.png` | Guide (`Charging, low battery`) | `D.charge(ctx, t, 79, 0)` (79% battery, `18:40`) |

**Explicitly excluded (always served from `assets/front/`):**
- `newyear-*.png` (New Year greeting scenes are rendered by `NewYear.js` and are unthemed)
- `letters.png` (Dots 5×7 glyph atlas for the city overlay)

For Phase 3 animated themes, pass a deterministic showcase timestamp `t` (e.g., `t = 0.5` or `t = 1.0`, with `colon = true` and `day = true`) so sprites, characters, and animations are captured in a clear, legible pose.

---

## 5. IPC & Storage Contract

### 5.1 Sailfish `dconf` Keys (`/apps/lights-themes/`)

Reuses the existing keys from `DESIGN.md` and adds **two optional keys** for preview coordination:

| Key | Writer | Example Value | Purpose |
| :--- | :--- | :--- | :--- |
| `/apps/lights-themes/path` | Picker / user | `"/usr/share/.../c64.json"` or `""` | Existing active theme path (`""` = built-in Dots). |
| `/apps/lights-themes/rev` | Picker / user | `"1798680123456"` | Existing hot-reload revision token. |
| `/apps/lights-themes/previewRev` | Picker | `"1798680123456"` | Written **only after** all 14 PNGs finish saving to cache. Must match `rev` (or be non-empty while `path` is non-empty) for the helper to mirror previews. |
| `/apps/lights-themes/previewMeta` | Picker | `"scene"` or `"colors #39ff6a"` | Tells Android whether the preview is a custom `scene` (Phase 2/3) or a Phase 1 `colors` palette (with its accent hex for optional Weather city tinting). |

> **Why a separate `previewRev` key?**  
> Writing `path` and `rev` lets the front screen switch instantaneously. Exporting 14 PNGs on an offscreen `Canvas` takes ~150–300 ms asynchronously. Writing `previewRev` only after the last PNG succeeds guarantees the helper never copies a partially-rendered set, and lets the helper detect stale previews if a user later changes `/apps/lights-themes/path` manually via `dconf` without running the picker.

### 5.2 On-Disk Directories & Atomic Stamp

| Path | Owner / Mode | Contents |
| :--- | :--- | :--- |
| `/home/defaultuser/.cache/callback-lights-themes/previews/` | `defaultuser:defaultuser` (`0755`) | The 14 `<name>.png` files rendered by the picker app. |
| `/home/.appsupport/instance/defaultuser/data/data/app.callback.lights/files/events/previews/` | `root:root` (`0755`, files `0644`) | Helper-validated mirror of the 14 PNGs, readable by Android AppSupport. |
| `.../files/events/theme` | `root:root` (`0644`, atomic `mv`) | Single-line stamp written **last**: `""` (built-in Dots) or `"<previewRev> <mode> [accentHex]"`. |

---

## 6. Component-by-Component Implementation Guide

### 6.1 Producer: Lights Themes Sailfish App (`lights-themes`)

#### Directory Creation
`lights-themes` currently launches directly via `Exec=sailfish-qml lights-themes` (pure QML, no C++ binary). QtQuick's `Canvas.save(path)` writes the PNG file directly, **but requires the parent directory to already exist**.

Two clean options to ensure `/home/defaultuser/.cache/callback-lights-themes/previews` exists:
- **Wrapper script (recommended):** Install `/usr/bin/lights-themes` (`mkdir -p "$HOME/.cache/callback-lights-themes/previews" && exec sailfish-qml lights-themes`) and point `lights-themes.desktop` `Exec=` at it.
- **Helper fallback:** `helper/callback-lights` can also create the directory owned by `defaultuser` on startup (`user mkdir -p /home/defaultuser/.cache/callback-lights-themes/previews`).

#### Offscreen Sequential Exporter in `qml/lights-themes.qml`
Add an invisible `128 × 160` `Canvas` (`visible: false`, `renderTarget: Canvas.Image`, `renderStrategy: Canvas.Immediate` or default `onPaint` queue) that renders and saves the 14 screens one by one when `applyTheme(path)` is called:

```qml
Canvas {
    id: previewExporter
    width: 128
    height: 160
    visible: false
    renderTarget: Canvas.Image

    property var queue: [
        "clock", "plain", "message", "text", "hidden", "news", "call",
        "music", "seek", "pause", "volume", "weather", "alarm", "charge"
    ]
    property int idx: -1
    property string exportRev: ""
    property string exportMeta: ""
    property string outDir: "/home/defaultuser/.cache/callback-lights-themes/previews"

    function start(rev, meta) {
        exportRev = rev
        exportMeta = meta
        idx = 0
        requestPaint()
    }

    onPaint: {
        if (idx < 0 || idx >= queue.length) return
        var ctx = getContext("2d")
        ctx.resetTransform && ctx.resetTransform()
        ctx.clearRect(0, 0, 128, 160)

        var id = queue[idx]
        PreviewSamples.paintForAndroid(ctx, D, id)

        var ok = save(outDir + "/" + id + ".png")
        if (!ok) {
            idx = -1
            return // Abort without bumping previewRev; Android stays on previous/Dots previews
        }

        idx++
        if (idx < queue.length) {
            requestPaint()
        } else {
            idx = -1
            themePreviewMeta.value = exportMeta
            themePreviewRev.value = exportRev
        }
    }
}
```

#### Important Producer Details
- **Match installed helper capabilities:** Before starting the export, load the theme with the exact same `hasPhase2` capability check already used in `loadIntoPreview(path)` — so if Lights only has Phase 1 installed, the exported PNGs are Phase 1 color-only Dots, matching the real front screen.
- **Match user settings:** Keep `D.setTwelve(...)` and `D.setLanguage(...)` synchronized with `/sailfish/i18n/lc_timeformat24h` and `/apps/lights-cover/language` (already wired in `lights-themes.qml`).
- **Switching back to built-in Dots (`path === ""`):** Do not export PNGs; clear `themePreviewMeta.value = ""` and set `themePreviewRev.value = ""`.
- **Re-export on language change (optional nice-to-have):** If `lightsLang` changes while the picker is open and `activePath` is set, re-run `previewExporter.start(...)` so localized text previews stay in sync.
- **Verify `Canvas.save()` on Sailfish Qt 5.6:** On older Qt 5.6 builds, verify that `visible: false` still executes `onPaint` after `requestPaint()`. If Qt skips painting an invisible `Canvas`, set `visible: true; opacity: 0; x: -200; enabled: false` (offscreen but active in the scene graph).

---

### 6.2 Bridge: Sailfish Helper (`helper/callback-lights`)

Add a small `previews()` function called from the existing `watch()` polling loop alongside `front`, `located`, and `listening`:

#### State Tracked in `watch()`
```sh
THEMES=/apps/lights-themes
PCACHE=/home/defaultuser/.cache/callback-lights-themes/previews
PREVIEW_NAMES="clock plain message text hidden news call music seek pause volume weather alarm charge"
themelast=start
```

#### Mirror Logic (with Strict Root Safety)
On each `watch()` tick (cheap: only reads two tiny dconf values, or caches last values):
1. Read `tpath=$(conf read $THEMES/path 2>/dev/null | tr -d "'\"")` and `trev=$(conf read $THEMES/previewRev 2>/dev/null | tr -dc '0-9')` and `arev=$(conf read $THEMES/rev 2>/dev/null | tr -dc '0-9')`.
2. Compute a combined key `tkey="$tpath|$arev|$trev"`. If `[ "$tkey" = "$themelast" ]` and `[ -e "$D/theme" ]`, return immediately (zero disk I/O in steady state).
3. **Built-in Dots or mismatched/stale `previewRev`:**
   - If `tpath` is empty, OR `trev` is empty, OR `[ "$trev" != "$arev" ]`:
     - Remove `$D/previews` (`rm -rf "$D/previews"`) and call `tell theme ""`.
     - Update `themelast=$tkey` and return.
     - *(Note: requiring `trev == arev` guarantees that if a user switches themes manually via `dconf` without the picker app, Android cleanly falls back to Dots rather than displaying screenshots of the previous theme!)*
4. **Validated copy into staging directory `$D/.previews`:**
   - Verify `[ -d "$D" ] && [ ! -h "$D" ]`.
   - `rm -rf "$D/.previews" && mkdir -p "$D/.previews"`.
   - For each `n` in `$PREVIEW_NAMES` (strict fixed allowlist — never glob):
     - Read the file **as `defaultuser`** (so a symlink planted by `defaultuser` can never read root-only files), capping at `32768` bytes (`32 KB`):
       ```sh
       # Check regular non-symlink file as defaultuser, check <= 32768 bytes, and verify PNG magic bytes
       user sh -c 'f="$1"; [ -f "$f" ] && [ ! -h "$f" ] && [ "$(wc -c < "$f")" -le 32768 ] && cat "$f"' _ "$PCACHE/$n.png" > "$D/.previews/$n.png"
       ```
     - Verify the copied file starts with the 8-byte PNG signature (`89 50 4e 47 0d 0a 1a 0a`) and is non-empty; if any single file fails validation, abort (`rm -rf "$D/.previews"`), do not update `$D/theme`, and return.
5. **Atomic swap & publish stamp last:**
   - Replace `$D/previews`:
     ```sh
     rm -rf "$D/.previews.old"
     [ -e "$D/previews" ] && mv "$D/previews" "$D/.previews.old"
     mv "$D/.previews" "$D/previews"
     rm -rf "$D/.previews.old"
     ```
   - Read sanitized `tmeta` (`conf read $THEMES/previewMeta 2>/dev/null | tr -dc 'a-z0-9# ' | head -c 32`).
   - Call `tell theme "$trev ${tmeta:-scene}"` (which atomically writes `$D/.theme` and `mv`s to `$D/theme`, triggering Android's `FileObserver.MOVED_TO`).
   - Update `themelast=$tkey`.

> **Permissions note:** `helper/callback-lights` sets `umask 022`, so `$D/previews` is `0755` and each PNG is `0644` — readable by the Android AppSupport process automatically, exactly like existing files in `$D`.

---

### 6.3 Consumer: Lights Android App (`Events.java` & `Main.java`)

The Android changes are self-contained and require **zero** new files or dependencies.

#### 1. `src/app/callback/lights/Events.java` (~5 lines)
- Add a cached stamp field updated by the existing `FileObserver`:
  ```java
  /** Active external theme preview stamp ("<rev> <mode> [accent]"), or empty for built-in Dots. */
  static volatile String theme = "";
  ```
- In `Events.start(Context c)` (right after `watch.startWatching()`):
  ```java
  theme = read(new File(d, "theme"));
  ```
- In `Events.event(Context c, String name, String v)`:
  ```java
  case "theme": theme = v; break;
  ```
  *(Optionally also invalidate the active `Main` view if open, or let `onResume` / next `onDraw` pick it up immediately.)*

#### 2. `src/app/callback/lights/Main.java` (~30–35 lines)
- Track which theme stamp the in-memory `pictures` map currently holds:
  ```java
  String previewTheme = "";
  ```
- Add a helper to decide which preview names may come from `events/previews/`:
  ```java
  static boolean themeable(String name) {
    return name != null && !name.equals("letters") && !name.startsWith("newyear-");
  }
  ```
- In `picture(String name)`:
  ```java
  Bitmap picture(String name) {
    String cur = Events.theme;
    if (!cur.equals(previewTheme)) {
      pictures.clear();
      previewTheme = cur;
    }
    String key = name + "-" + Lang.code;
    if (!pictures.containsKey(key)) {
      Bitmap b = null;
      if (!cur.isEmpty() && themeable(name)) {
        File f = new File(new File(Events.dir(m), "previews"), name + ".png");
        if (f.isFile() && f.length() > 0 && f.length() <= 32768) {
          Bitmap dec = BitmapFactory.decodeFile(f.getPath());
          if (dec != null && dec.getWidth() == 128 && dec.getHeight() == 160) b = dec;
        }
      }
      if (b == null) {
        try (java.io.InputStream in = m.getAssets().open(asset(name))) { b = BitmapFactory.decodeStream(in); }
        catch (java.io.IOException e) { b = null; }
      }
      pictures.put(key, b);
    }
    return pictures.get(key);
  }
  ```
- **Also check `Events.theme` on `onResume()`** (in case the `FileObserver` process was restarted while the user was in the Sailfish Themes app):
  ```java
  Events.theme = Events.read(new File(Events.dir(this), "theme"));
  ```

---

## 7. Security, Performance & Edge Cases

### 7.1 Security Threat Model

| Potential Risk | Mitigation |
| :--- | :--- |
| Symlink traversal by root helper reading `defaultuser` cache | Helper reads via `runuser -u defaultuser` (`user sh -c ...`), checks `[ -f "$f" ] && [ ! -h "$f" ]`, and never writes through symlinks (`set -C`, `[ ! -h "$D" ]`). |
| Arbitrary filename / path traversal (`../`) | Fixed 14-item `PREVIEW_NAMES` allowlist in helper; Android only constructs `new File(previewsDir, name + ".png")` from hardcoded internal preview names. |
| Oversized or decompression-bomb PNG | Helper caps every file at `32 KB` and validates PNG magic bytes; Android re-checks `f.length() <= 32768` and rejects any bitmap whose decoded dimensions are not exactly `128 × 160`. |
| Corrupted or truncated PNG | `BitmapFactory.decodeFile` returns `null`, and `picture()` transparently falls back to built-in `assets/front/<name>.png`. |
| Unbounded memory / disk growth | Exactly 14 files max (`14 × ~1–4 KB ≈ 20–50 KB` on disk; `14 × 128 × 160 × 4 ≈ 1.1 MB` max decoded RAM, identical to built-in Dots). |

### 7.2 Performance
- **Steady-state helper cost:** Reading two `dconf` values (or even better, keeping the helper's existing loop lean by reading `previewRev` only when `path` is non-empty). Zero file I/O when unchanged.
- **Steady-state Android cost:** Zero filesystem I/O during `onDraw()` — `Events.theme` is an in-memory `volatile String`, and decoded `Bitmap`s are cached in `pictures` just like built-in assets.
- **Theme switch latency:** ~150–300 ms in the picker app to export 14 `128 × 160` PNGs, plus ≤ 1 polling cycle in `callback-lights` to mirror ~20 KB to `events/previews/`.

### 7.3 Edge Cases
1. **Switching back to built-in Dots:** `path` becomes `""` → helper removes `$D/previews/` and writes `events/theme = ""` → Android clears `pictures` cache and immediately returns to `assets/front/`.
2. **User changes theme manually via `dconf` (without the picker app):** `rev` changes while `previewRev` stays stale (`trev != arev`) → helper detects the mismatch, removes `$D/previews/`, and clears `events/theme` so Android never shows a misleading preview from the old theme.
3. **User changes language in Lights Android:** `assets/front/` handles language changes automatically, whereas Sailfish-rendered PNGs use the language that was active when exported.
   - *Simple behavior:* Re-opening/applying in Lights Themes updates localized previews; meanwhile non-localized screens remain accurate.
   - *Optional enhancement:* Store the language code in `previewMeta` (`"scene en"`); if `Lang.code` differs from the preview's language on text-bearing screens (`clock`, `plain`, `alarm`, `hidden`, `text`, `news`), either still show the theme preview (recommended, since the theme's visual look matters most) or fall back to built-in.
4. **Old helper or helper uninstalled:** `events/theme` doesn't exist → `Events.theme` is `""` → Android behaves 100% identically to stock Lights.
5. **Android app open while switching themes:** `FileObserver` updates `Events.theme` on `MOVED_TO`, and `onResume()` re-reads `events/theme` when returning from the Sailfish Themes app, so previews refresh immediately without restarting Lights.

### 7.4 Weather City Overlay Handling
In stock `Main.java`:
```java
if (!city.isEmpty()) word(c, city, 16, y + 124 * px, px);
```
This draws Dots' 5×7 blue bitmap letters at `y = 124` over `weather.png` (which is built with `city: ""` in `dev/front-preview.js`).

With custom themes, there are two clean ways to handle this:

- **Option 1 — Uniform & simplest (recommended):**
  - Sailfish renders `weather.png` with a sample city already drawn by the theme itself (e.g., `"Zagreb"`, or the user's current first city read from `/apps/lights-cover/place`).
  - In `Main.java`, skip `word(c, city, ...)` whenever a custom `weather.png` is active (`if (!city.isEmpty() && !customPreview)`).
  - Works cleanly for every Phase 1, Phase 2, and Phase 3 theme without risking misaligned Dots letters stamped over custom layouts (like LCARS bars or Castaway's ocean).

- **Option 2 — Keep dynamic city name for Phase 1 `colors`-only themes:**
  - When `previewMeta` starts with `"colors "` (Phase 1), Sailfish renders `weather.png` with `city: ""` (same as `dev/front-preview.js`), and `Main.java` still calls `word(c, city, ...)` tinted with the theme's accent color from `previewMeta` instead of hardcoded `0xff5ab9ff`.
  - When `previewMeta` starts with `"scene"` (Phase 2/3), use Option 1 (sample city baked into `weather.png`, skip `word()`).

---

## 8. Future Extension: Headless Generation Without the Picker App

This design intentionally decouples the **producer** from the **bridge** and **consumer**:
- `helper/callback-lights` only cares about `$PCACHE/*.png` + `previewRev`.
- `lights.apk` only cares about `events/previews/*.png` + `events/theme`.

If Lights ever ships a built-in headless preview generator (or if another third-party theme picker is created), it only needs to write the same 14 `128 × 160` PNGs and bump `/apps/lights-themes/previewRev` — with zero changes required in `helper/callback-lights` or `lights.apk`.

---

## 9. Verification Checklist (When Implementing)

1. **Built-in Dots baseline:** With `/apps/lights-themes/path = ""`, confirm `$D/previews/` does not exist, `events/theme` is empty, and all Android previews match stock Lights byte-for-byte.
2. **Phase 1, Phase 2, and Phase 3 themes:** Apply one theme of each phase (e.g., `phosphor-green`, `c64`, `castaway`) and verify all 14 screens across **Front screen**, **Messages**, and **Help ("What it shows")**.
3. **New Year unthemed check:** On Dec 31 / Jan 1 (or test mode), verify `newyear-*` previews still load cleanly from `assets/front/`.
4. **Weather overlay check:** Verify no stray Dots blue letters overlap custom Phase 2/3 `weather.png` previews.
5. **Switch back to Dots:** Select **Dots** in Lights Themes → return to Lights Android → confirm instant revert to built-in previews with no restart required.
6. **Stale/manual `dconf` safety:** Change `/apps/lights-themes/path` and `rev` directly via `dconf` without updating `previewRev` → confirm helper clears `events/previews/` and Android cleanly falls back to built-in Dots.
7. **Corrupt/oversized file resilience:** Replace one cached PNG with garbage bytes or a `> 32 KB` file or a symlink → confirm helper rejects it cleanly and Android never crashes.

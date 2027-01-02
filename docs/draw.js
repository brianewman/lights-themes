// Auto-generated from qml/ThemeRender.js + qml/Draw.js by dev/sync-docs.js — do not edit directly.
(function(global) {
  var Qt = {
    rgba: function(r, g, b, a) {
      return "rgba(" + Math.round(r * 255) + "," + Math.round(g * 255) + "," + Math.round(b * 255) + "," + a + ")";
    }
  };
  var TR = (function() {
// Bounded, zero-code declarative JSON scene renderer for Callback Lights (Phase 2).
// Completely theme-agnostic: renders any theme defined purely as JSON colors, optional
// bitmap fonts / pixel pictures, and bounded per-screen lists of declarative primitives.
// Strictly ES5 / QtQuick 2.6 Canvas 2D compatible (128 x 160).

var MAX_ELEMENTS = 64
var MAX_FONTS = 4
var MAX_GLYPHS = 128
var MAX_GLYPH_DIM = 12
var MAX_PICTURES = 64
var MAX_PIC_DIM = 64
var MAX_PARTICLES = 16
var MAX_FPS = 10
var MAX_PALETTE = 64

function pickHex(obj, key, fallback) {
    var v = obj && typeof obj[key] === "string" ? obj[key].trim() : ""
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : fallback
}
function clamp(v, lo, hi, fallback) {
    var n = Number(v)
    return isNaN(n) ? fallback : Math.max(lo, Math.min(hi, n))
}

function parseBitmapFont(raw) {
    if (!raw || typeof raw !== "object" || !raw.glyphs || typeof raw.glyphs !== "object") return null
    var w = Math.floor(clamp(raw.width, 3, MAX_GLYPH_DIM, 6))
    var h = Math.floor(clamp(raw.height, 4, MAX_GLYPH_DIM, 7))
    var prop = !!raw.proportional
    var glyphs = {}, count = 0
    for (var ch in raw.glyphs) {
        if (count >= MAX_GLYPHS) break
        if (ch.length !== 1) continue
        var rows = raw.glyphs[ch]
        if (!Array.isArray(rows) || rows.length === 0) continue
        var out = []
        for (var r = 0; r < h && r < rows.length; r++) out.push(String(rows[r] || "").slice(0, w))
        glyphs[ch] = out
        count++
    }
    return count > 0 ? { width: w, height: h, proportional: prop, glyphs: glyphs } : null
}

function parseFonts(raw) {
    var out = {}, count = 0
    if (!raw || typeof raw !== "object") return out
    for (var k in raw) {
        if (count >= MAX_FONTS) break
        var f = parseBitmapFont(raw[k])
        if (f) { out[String(k).slice(0, 16)] = f; count++ }
    }
    return out
}

function parsePictures(raw) {
    var pics = {}, count = 0
    if (!raw || typeof raw !== "object") return pics
    for (var k in raw) {
        if (count >= MAX_PICTURES) break
        var rows = raw[k]
        if (!Array.isArray(rows) || rows.length === 0) continue
        var out = []
        for (var r = 0; r < MAX_PIC_DIM && r < rows.length; r++) out.push(String(rows[r] || "").slice(0, MAX_PIC_DIM))
        pics[String(k).toLowerCase().slice(0, 24)] = out
        count++
    }
    return pics
}

function parsePalette(raw) {
    var out = {}, count = 0
    if (!raw || typeof raw !== "object") return out
    for (var k in raw) {
        if (count >= MAX_PALETTE) break
        if (k.length !== 1 || k === "." || k === " ") continue
        var v = typeof raw[k] === "string" ? raw[k].trim() : ""
        if (/^#[0-9a-fA-F]{6}$/.test(v) || v.charAt(0) === "$") {
            out[k] = v.charAt(0) === "#" ? v.toLowerCase() : v
            count++
        }
    }
    return out
}

function parseElements(arr) {
    if (!Array.isArray(arr)) return null
    var out = []
    for (var i = 0; i < arr.length && out.length < MAX_ELEMENTS; i++) {
        var e = arr[i]
        if (e && typeof e === "object" && typeof e.type === "string") out.push(e)
    }
    return out
}

// Returns null if JSON only defines Phase 1 colors (built-in Dots renders it); else returns bounded scene config.
function parseConfig(data, pal) {
    if (!data || typeof data !== "object") return null
    if (!data.screens || typeof data.screens !== "object") return null

    var col = data.colors && typeof data.colors === "object" ? data.colors : {}
    var rail = []
    if (Array.isArray(col.rail)) {
        for (var i = 0; i < 4 && i < col.rail.length; i++) {
            var rv = typeof col.rail[i] === "string" ? col.rail[i].trim() : ""
            if (/^#[0-9a-fA-F]{6}$/.test(rv)) rail.push(rv.toLowerCase())
        }
    }
    var screens = {}, screenCount = 0
    var validScreens = ["face", "charge", "battery", "call", "news", "textPage", "clear", "music", "weather", "alarm", "countdown"]
    for (var s = 0; s < validScreens.length; s++) {
        var sk = validScreens[s]
        var list = parseElements(data.screens[sk])
        if (list && list.length > 0) { screens[sk] = list; screenCount++ }
    }
    if (screenCount === 0) return null

    return {
        c: {
            bg: pal.bg,
            surface: pickHex(col, "surface", "#141a21"),
            border: pickHex(col, "border", pal.accent),
            grid: pal.grid,
            unlit: pal.unlit,
            text: pal.text,
            muted: pal.muted,
            accent: pal.accent,
            ok: pal.ok,
            warn: pal.warn,
            alarm: pal.alarm,
            low: pal.low,
            warm: pal.warm,
            moon: pal.moon,
            rail0: rail[0] || pal.alarm,
            rail1: rail[1] || pal.accent,
            rail2: rail[2] || pal.warm
        },
        fonts: parseFonts(data.fonts),
        pictures: parsePictures(data.pictures),
        palette: parsePalette(data.palette),
        fps: Math.floor(clamp(data.fps, 0, MAX_FPS, 0)),
        clock: data.clock === "wall" ? "wall" : "wake",
        skits: Math.floor(clamp(data.skits, 0, 16, 0)),
        skitBy: data.skitBy === "minute" ? "minute" : "wake",
        scanlines: clamp(data.scanlines, 0, 0.6, 0),
        common: parseElements(data.common) || [],
        screens: screens
    }
}

function hasScreen(T, name) {
    return !!(T && T.screens && T.screens[name])
}

// ---------- Token & Condition Evaluation (pure lookup, zero eval) ----------

function resolveColor(T, spec, st, fallback) {
    if (!spec || typeof spec !== "string") return fallback || T.c.text
    var s = spec.trim()
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase()
    if (s.charAt(0) === "$") {
        var k = s.slice(1)
        if (st.colors && st.colors[k]) return st.colors[k]
        if (T.c[k]) return T.c[k]
    }
    return fallback || T.c.text
}

function evalWhen(when, st) {
    if (!when || typeof when !== "string") return true
    var parts = when.split(",")
    for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim()
        if (!p) continue
        var neg = p.charAt(0) === "!"
        var key = neg ? p.slice(1) : p
        var val = !!st.flags[key]
        if (neg ? val : !val) return false
    }
    return true
}

function formatText(tpl, st, D) {
    if (tpl === undefined || tpl === null) return ""
    return String(tpl).replace(/\{([a-zA-Z0-9_:? ]+)\}/g, function(_, token) {
        if (token.indexOf("tr:") === 0) return D.tr(token.slice(3))
        var v = st.vars[token]
        return v !== undefined && v !== null ? String(v) : ""
    })
}

// ---------- Low-Level Drawing Primitives ----------

function roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r || 0, w / 2, h / 2))
    ctx.beginPath()
    if (r <= 0) { ctx.rect(x, y, w, h); return }
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
}

function padR(s, n) { while (s.length < n) s += " "; return s.slice(0, n) }
function clipLen(s, n) { return s.length <= n ? s : s.slice(0, Math.max(1, n - 1)) + "." }

function glyphCols(bm, ch) {
    if (!bm.proportional) return bm.width
    if (ch === " ") return Math.max(2, Math.floor(bm.width * 0.5))
    var g = bm.glyphs[ch] || bm.glyphs[ch.toUpperCase()]
    return g && g.length && g[0].length ? g[0].length : bm.width
}
function bitmapTextW(bm, str, sx, D) {
    var w = 0, i
    for (i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        var cw = (D && D.isEmojiPua && D.isEmojiPua(ch.charCodeAt(0))) ? 9 : glyphCols(bm, ch === "\u0001" ? ":" : ch)
        w += cw * sx + (i > 0 ? sx : 0)
    }
    return w
}
function drawBitmapText(ctx, bm, str, x, y, color, sx, sy, align, baseline, D) {
    sx = Math.max(1, Math.min(6, Math.round(sx || 1)))
    sy = Math.max(1, Math.min(6, Math.round(sy || sx)))
    var totalW = bitmapTextW(bm, str, sx, D)
    var ox = align === "center" ? Math.round(x - totalW / 2) : align === "right" ? Math.round(x - totalW) : Math.round(x)
    var oy = baseline === "top" ? Math.round(y) : Math.round(y - (bm.height * sy) / 2)
    var curX = ox
    for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        if (ch === "\u0001") {
            curX += (glyphCols(bm, ":") + 1) * sx
            continue
        }
        if (D && D.isEmojiPua && D.isEmojiPua(ch.charCodeAt(0))) {
            D.drawEmoji(ctx, ch, curX, Math.round(oy + ((bm.height - 9) * sy) / 2), sx, false)
            curX += (9 + 1) * sx
            continue
        }
        var cw = glyphCols(bm, ch)
        var g = bm.glyphs[ch] || bm.glyphs[ch.toUpperCase()] || bm.glyphs[" "]
        if (g) {
            ctx.fillStyle = color
            for (var r = 0; r < g.length; r++) {
                var row = g[r]
                for (var c = 0; c < row.length; c++) {
                    if (row.charAt(c) !== "." && row.charAt(c) !== " ") {
                        ctx.fillRect(curX + c * sx, oy + r * sy, sx, sy)
                    }
                }
            }
        }
        curX += (cw + 1) * sx
    }
}
function drawInlineText(ctx, D, str, x, y, align, base, col, size) {
    var hasE = false, hasSep = str.indexOf("\u0001") >= 0, i
    for (i = 0; i < str.length; i++) if (D.isEmojiPua && D.isEmojiPua(str.charCodeAt(i))) { hasE = true; break }
    if (!hasE && !hasSep) {
        ctx.textAlign = align; ctx.textBaseline = base; ctx.fillStyle = col; ctx.fillText(str, x, y)
        return
    }
    if (!hasE && hasSep) {
        var fullStr = str.replace(/\u0001/g, ":")
        var fullW = ctx.measureText(fullStr).width
        var bx = align === "center" ? (x - fullW / 2) : align === "right" ? (x - fullW) : x
        var parts = str.split("\u0001"), acc = ""
        ctx.textAlign = "left"; ctx.textBaseline = base; ctx.fillStyle = col
        for (i = 0; i < parts.length; i++) {
            if (parts[i]) ctx.fillText(parts[i], bx + (acc ? ctx.measureText(acc).width : 0), y)
            acc += parts[i] + ":"
        }
        return
    }
    var es = Math.max(1, Math.min(3, Math.round((size || 11) / 10)))
    var ew = 9 * es + 1
    var segs = [], cur = "", totalW = 0
    for (i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        if (ch === "\u0001") {
            if (cur) { var tw0 = ctx.measureText(cur).width; segs.push({ t: cur, w: tw0 }); totalW += tw0; cur = "" }
            var cw = ctx.measureText(":").width; segs.push({ gap: true, w: cw }); totalW += cw
        } else if (D.isEmojiPua(str.charCodeAt(i))) {
            if (cur) { var tw = ctx.measureText(cur).width; segs.push({ t: cur, w: tw }); totalW += tw; cur = "" }
            segs.push({ e: ch, w: ew }); totalW += ew
        } else cur += ch
    }
    if (cur) { var lw = ctx.measureText(cur).width; segs.push({ t: cur, w: lw }); totalW += lw }
    var ox = align === "center" ? (x - totalW / 2) : align === "right" ? (x - totalW) : x
    var ey = base === "top" ? y : Math.round(y - (9 * es) / 2)
    ctx.textAlign = "left"; ctx.textBaseline = base
    for (i = 0; i < segs.length; i++) {
        if (segs[i].e) D.drawEmoji(ctx, segs[i].e, ox, ey, es, false)
        else if (!segs[i].gap) { ctx.fillStyle = col; ctx.fillText(segs[i].t, ox, y) }
        ox += segs[i].w
    }
}
function drawGridEl(ctx, T, e, st, tr) {
    var x0 = Math.max(0, Math.round(tr.x)), y0 = Math.max(0, Math.round(tr.y))
    var x1 = Math.min(128, x0 + Math.max(0, Math.round(Number(e.w) || 128)))
    var y1 = Math.min(160, y0 + Math.max(0, Math.round(Number(e.h) || 160)))
    var sx = Math.max(3, Math.floor(Number(e.stepX || e.step) || 4))
    var sy = Math.max(3, Math.floor(Number(e.stepY || e.step) || sx))
    var sz = clamp(e.size, 1, Math.min(sx, sy), 2)
    var shape = e.shape || "square"
    ctx.fillStyle = resolveColor(T, e.color, st, T.c.grid)
    for (var gy = y0; gy < y1; gy += sy) {
        for (var gx = x0; gx < x1; gx += sx) {
            if (shape === "circle") { ctx.beginPath(); ctx.arc(gx + sz / 2, gy + sz / 2, sz / 2, 0, Math.PI * 2); ctx.fill() }
            else ctx.fillRect(gx, gy, sz, sz)
        }
    }
}
function drawMeterEl(ctx, T, D, e, st, tr) {
    var rows = null
    if (e.picture && T.pictures[String(e.picture).toLowerCase()]) rows = T.pictures[String(e.picture).toLowerCase()]
    else if (e.emoji && D.emojiLookup) rows = D.emojiLookup(e.emoji)
    if (!rows || !rows.length) return
    var scale = Math.max(1, Math.min(4, Math.round(Number(e.scale) || 2)))
    var h = rows.length, w = rows[0].length
    var ox = e.centered !== false ? Math.round((tr.cx || tr.x || 64) - (w * scale) / 2) : Math.round(tr.x || tr.cx || 0)
    var oy = e.centered !== false ? Math.round((tr.cy || tr.y || 72) - (h * scale) / 2) : Math.round(tr.y || tr.cy || 0)
    var val = st.metrics[e.value]
    var frac = val !== undefined ? Math.max(0, Math.min(1, val)) : 0
    var dir = e.dir || "up"
    var onCol = resolveColor(T, e.onColor || e.color, st, T.c.warn)
    var offCol = resolveColor(T, e.offColor, st, T.c.unlit)
    var pulseCol = resolveColor(T, e.pulseColor, st, T.c.text)
    var t = animTime(T, st)
    var band = (e.pulse && !st.flags.full && frac > 0.05) ? (((t % 1.6) / 1.6) * (frac + 0.25) - 0.12) : -10
    for (var j = 0; j < h; j++) {
        var row = rows[j]
        for (var k = 0; k < row.length; k++) {
            var ch = row.charAt(k)
            if (ch === "." || ch === " ") continue
            var pos = dir === "right" ? (k / w) : dir === "left" ? ((w - 1 - k) / w) : dir === "down" ? (j / h) : ((h - 1 - j) / h)
            if (pos < frac) {
                var near = Math.abs(pos - band) < 0.11
                ctx.fillStyle = near ? pulseCol : (e.preserveColors && D.emojiLookup && e.emoji ? (T.palette[ch] || onCol) : onCol)
            } else {
                ctx.fillStyle = offCol
            }
            ctx.fillRect(ox + k * scale, oy + j * scale, scale, scale)
        }
    }
}

function wrapBitmap(s, cols, maxLines) {
    var words = s.replace(/\s+/g, " ").trim().split(" "), out = [], line = ""
    for (var i = 0; i < words.length; i++) {
        var w = words[i]
        if (!w) continue
        var test = line ? line + " " + w : w
        if (test.length <= cols) { line = test; continue }
        if (line) { out.push(line); if (maxLines && out.length >= maxLines) return out; line = "" }
        while (w.length > cols) {
            out.push(w.slice(0, cols))
            if (maxLines && out.length >= maxLines) return out
            w = w.slice(cols)
        }
        line = w
    }
    if (line && (!maxLines || out.length < maxLines)) out.push(line)
    return out
}

// Beveled 7-segment renderer
var SEG_MAP = {
    "0": 63, "1": 6, "2": 91, "3": 79, "4": 102, "5": 109, "6": 125, "7": 7, "8": 127, "9": 111,
    "-": 64, " ": 0
}
function hSeg(ctx, x, y, len, t) {
    var ht = t / 2
    ctx.beginPath()
    ctx.moveTo(x + ht, y); ctx.lineTo(x + len - ht, y); ctx.lineTo(x + len, y + ht)
    ctx.lineTo(x + len - ht, y + t); ctx.lineTo(x + ht, y + t); ctx.lineTo(x, y + ht)
    ctx.closePath(); ctx.fill()
}
function vSeg(ctx, x, y, len, t) {
    var ht = t / 2
    ctx.beginPath()
    ctx.moveTo(x + ht, y); ctx.lineTo(x + t, y + ht); ctx.lineTo(x + t, y + len - ht)
    ctx.lineTo(x + ht, y + len); ctx.lineTo(x, y + len - ht); ctx.lineTo(x, y + ht)
    ctx.closePath(); ctx.fill()
}
function segDigit(ctx, ch, x, y, w, h, t, onCol, offCol) {
    var mask = SEG_MAP[ch] !== undefined ? SEG_MAP[ch] : 0
    var gap = t <= 2.5 ? 0.5 : Math.max(1, Math.round(t * 0.35))
    var midY = Math.round((h - t) / 2), hl = w - t - gap * 2, vlTop = midY - gap * 2, vlBot = h - midY - t - gap * 2
    function seg(bit, fn) { ctx.fillStyle = (mask & bit) ? onCol : offCol; fn() }
    seg(1,  function() { hSeg(ctx, x + t / 2 + gap, y, hl, t) })
    seg(64, function() { hSeg(ctx, x + t / 2 + gap, y + midY, hl, t) })
    seg(8,  function() { hSeg(ctx, x + t / 2 + gap, y + h - t, hl, t) })
    seg(32, function() { vSeg(ctx, x, y + t / 2 + gap, vlTop, t) })
    seg(2,  function() { vSeg(ctx, x + w - t, y + t / 2 + gap, vlTop, t) })
    seg(16, function() { vSeg(ctx, x, y + midY + t / 2 + gap, vlBot, t) })
    seg(4,  function() { vSeg(ctx, x + w - t, y + midY + t / 2 + gap, vlBot, t) })
}
function drawSegString(ctx, str, cx, cy, dw, dh, dt, onCol, offCol, colonOn, align) {
    var gap = Math.max(2, Math.round(dw * 0.22)), colW = Math.max(4, Math.round(dt * 1.9))
    var total = 0, i
    for (i = 0; i < str.length; i++) total += (str.charAt(i) === ":" ? colW : dw) + (i > 0 ? gap : 0)
    var x = align === "left" ? Math.round(cx) : align === "right" ? Math.round(cx - total) : Math.round(cx - total / 2)
    var y = Math.round(cy - dh / 2)
    for (i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        if (ch === ":") {
            ctx.fillStyle = colonOn ? onCol : offCol
            var s = Math.max(2, dt * 0.9)
            ctx.fillRect(x + (colW - s) / 2, y + dh * 0.28 - s / 2, s, s)
            ctx.fillRect(x + (colW - s) / 2, y + dh * 0.72 - s / 2, s, s)
            x += colW + gap
        } else {
            segDigit(ctx, ch, x, y, dw, dh, dt, onCol, offCol)
            x += dw + gap
        }
    }
}

function drawBolt(ctx, cx, cy, s, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(cx + 1 * s, cy - 9 * s); ctx.lineTo(cx - 5 * s, cy + 1 * s); ctx.lineTo(cx - 0.5 * s, cy + 1 * s)
    ctx.lineTo(cx - 2 * s, cy + 9 * s); ctx.lineTo(cx + 5 * s, cy - 1 * s); ctx.lineTo(cx + 0.5 * s, cy - 1 * s)
    ctx.closePath(); ctx.fill()
}

function drawHandset(ctx, cx, cy, s, color) {
    ctx.save()
    ctx.translate(cx, cy); ctx.rotate(-0.65)
    ctx.strokeStyle = color; ctx.lineWidth = 3.2 * s; ctx.lineCap = "round"
    ctx.beginPath(); ctx.arc(0, 4 * s, 11 * s, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke()
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(-9.5 * s, -2 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(9.5 * s, -2 * s, 3.2 * s, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
}

function drawPicture(ctx, T, rows, cx, cy, scale, opts) {
    if (!rows || !rows.length) return
    scale = Math.max(1, Math.min(4, Math.round(scale || 2)))
    var h = rows.length, w = rows[0].length
    var centered = !opts || opts.centered !== false
    var flipX = !!(opts && opts.flipX), flipY = !!(opts && opts.flipY)
    var rot = opts && opts.rot ? (((Math.round(Number(opts.rot) / 90) % 4) + 4) % 4) : 0
    var outW = (rot === 1 || rot === 3) ? h : w
    var outH = (rot === 1 || rot === 3) ? w : h
    var remap = opts && opts.remap && typeof opts.remap === "object" ? opts.remap : null
    var st = opts && opts.st ? opts.st : { colors: {} }
    var ox = centered ? Math.round(cx - (outW * scale) / 2) : Math.round(cx)
    var oy = centered ? Math.round(cy - (outH * scale) / 2) : Math.round(cy)
    var basePal = { "#": T.c.text, "w": T.c.text, "a": T.c.accent, "c": T.c.warm, "y": T.c.warn, "g": T.c.ok, "r": T.c.low, "m": T.c.muted, "o": T.c.alarm, "b": T.c.bg }
    for (var j = 0; j < h; j++) {
        var row = rows[flipY ? h - 1 - j : j]
        var rw = row.length
        for (var k = 0; k < rw; k++) {
            var ch = row.charAt(flipX ? rw - 1 - k : k)
            if (ch === "." || ch === " ") continue
            var dk = k, dj = j
            if (rot === 1) { dk = h - 1 - j; dj = k }
            else if (rot === 2) { dk = rw - 1 - k; dj = h - 1 - j }
            else if (rot === 3) { dk = j; dj = rw - 1 - k }
            var spec = (remap && remap[ch]) || (T.palette && T.palette[ch]) || basePal[ch]
            ctx.fillStyle = spec ? (spec.charAt(0) === "$" ? resolveColor(T, spec, st, T.c.text) : spec) : T.c.text
            ctx.fillRect(ox + dk * scale, oy + dj * scale, scale, scale)
        }
    }
}

// ---------- Declarative Animation Evaluators (Pure, Stateless, Bounded) ----------

function animTime(T, st) {
    if (T.clock === "wall") {
        if (st.wallT !== undefined && st.wallT !== null) return st.wallT
        return (Date.now() / 1000) % 86400
    }
    return st.t || 0
}

function evalSkit(e, st) {
    if (e.skit === undefined || e.skit === null) return true
    if (typeof e.skit === "number") return st.skit === e.skit
    if (Array.isArray(e.skit)) return e.skit.indexOf(st.skit) >= 0
    return true
}

function evalShow(show, ct) {
    if (!Array.isArray(show) || !show.length) return true
    if (typeof show[0] === "number") return ct >= show[0] && ct < (show[1] !== undefined ? show[1] : 1e9)
    for (var i = 0; i < show.length; i++) {
        var seg = show[i]
        if (Array.isArray(seg) && ct >= seg[0] && ct < (seg[1] !== undefined ? seg[1] : 1e9)) return true
    }
    return false
}

function evalTrack(tr, t) {
    var from = Number(tr.from) || 0, to = tr.to !== undefined ? Number(tr.to) : from
    var period = Math.max(0.1, Number(tr.period) || 4)
    var phase = Number(tr.phase) || 0
    var mode = tr.mode || "loop"
    var u = ((t / period + phase) % 1 + 1) % 1
    if (mode === "pingpong") {
        var p = u < 0.5 ? u * 2 : (1 - u) * 2
        return { v: from + (to - from) * p, dir: u < 0.5 ? 1 : -1 }
    }
    if (mode === "sin") {
        var s = 0.5 + 0.5 * Math.sin((t / period + phase) * Math.PI * 2)
        return { v: from + (to - from) * s, dir: 0 }
    }
    if (mode === "blink") {
        return { v: u < 0.5 ? to : from, dir: 0 }
    }
    return { v: from + (to - from) * u, dir: to >= from ? 1 : -1 }
}

function evalPath(path, ct) {
    if (!Array.isArray(path) || !path.length) return null
    if (path.length === 1 || ct <= path[0][0]) {
        var k = path[0]
        return { x: Number(k[1]) || 0, y: Number(k[2]) || 0, flipX: typeof k[3] === "boolean" ? k[3] : null, frameSet: typeof k[4] === "string" ? k[4] : null, dir: 0 }
    }
    var last = path[path.length - 1]
    if (ct >= last[0]) {
        return { x: Number(last[1]) || 0, y: Number(last[2]) || 0, flipX: typeof last[3] === "boolean" ? last[3] : null, frameSet: typeof last[4] === "string" ? last[4] : null, dir: 0 }
    }
    for (var i = 0; i < path.length - 1; i++) {
        var a = path[i], b = path[i + 1]
        if (ct >= a[0] && ct <= b[0]) {
            var span = Math.max(0.0001, b[0] - a[0])
            var f = (ct - a[0]) / span
            var ax = Number(a[1]) || 0, ay = Number(a[2]) || 0
            var bx = Number(b[1]) || 0, by = Number(b[2]) || 0
            var dx = bx - ax, dy = by - ay
            var rot = null
            if (Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01) {
                rot = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 0 : 180) : (dy >= 0 ? 90 : 270)
            }
            return {
                x: ax + dx * f,
                y: ay + dy * f,
                flipX: typeof a[3] === "boolean" ? a[3] : null,
                frameSet: typeof a[4] === "string" ? a[4] : null,
                dir: dx < -0.01 ? -1 : dx > 0.01 ? 1 : 0,
                rot: rot
            }
        }
    }
    return null
}

function evalAnim(e, T, st) {
    var out = {
        visible: true,
        x: Number(e.x) || 0,
        y: Number(e.y) || 0,
        cx: Number(e.cx) || 0,
        cy: Number(e.cy) || 0,
        flipX: !!e.flipX,
        flipY: !!e.flipY,
        rot: Number(e.rot) || 0,
        frameSet: null,
        alpha: e.alpha !== undefined ? clamp(e.alpha, 0, 1, 1) : 1
    }
    var a = e.anim
    if (!a || typeof a !== "object") return out
    var t = animTime(T, st)
    var cycle = Math.max(0.1, Number(a.cycle) || 10)
    var ct = ((t % cycle) + cycle) % cycle
    if (a.show && !evalShow(a.show, ct)) { out.visible = false; return out }
    if (a.path) {
        var pt = evalPath(a.path, ct)
        if (pt) {
            out.x = pt.x; out.y = pt.y; out.cx = pt.x; out.cy = pt.y
            if (a.autoRotate && pt.rot !== null) {
                out.rot = pt.rot; out.flipX = false
            } else if (pt.flipX !== null) {
                out.flipX = pt.flipX
            } else if (a.autoFlipX && pt.dir !== 0) {
                out.flipX = pt.dir < 0
            }
            if (pt.frameSet) out.frameSet = pt.frameSet
        }
    }
    if (a.x && typeof a.x === "object") {
        var tx = evalTrack(a.x, t)
        if (a.x.relative) { out.x += tx.v; out.cx += tx.v } else { out.x = tx.v; out.cx = tx.v }
        if ((a.x.autoFlipX || a.autoFlipX) && tx.dir !== 0) {
            var goingLeft = (Number(a.x.to) >= Number(a.x.from)) ? (tx.dir < 0) : (tx.dir > 0)
            out.flipX = a.x.invertFlip ? !goingLeft : goingLeft
        }
    }
    if (a.y && typeof a.y === "object") {
        var ty = evalTrack(a.y, t)
        if (a.y.relative) { out.y += ty.v; out.cy += ty.v } else { out.y = ty.v; out.cy = ty.v }
    }
    if (a.alpha && typeof a.alpha === "object") {
        out.alpha = clamp(evalTrack(a.alpha, t).v, 0, 1, out.alpha)
    }
    return out
}

function drawSpriteEl(ctx, T, e, st, tr) {
    var list = (tr.frameSet && e.frameSets && Array.isArray(e.frameSets[tr.frameSet]) && e.frameSets[tr.frameSet].length)
             ? e.frameSets[tr.frameSet] : e.frames
    if (!Array.isArray(list) || !list.length) return
    var t = animTime(T, st)
    var fps = Math.max(0.25, Number(e.fps) || 4)
    var idx = Math.floor(Math.max(0, t * fps + (Number(e.phase) || 0))) % list.length
    var key = String(list[idx] || "").toLowerCase()
    var rows = T.pictures[key]
    if (!rows) return
    drawPicture(ctx, T, rows, tr.x, tr.y, Number(e.scale) || 1, {
        centered: e.centered !== false,
        flipX: tr.flipX,
        flipY: tr.flipY,
        rot: tr.rot,
        remap: e.remap,
        st: st
    })
}

function drawParticlesEl(ctx, T, e, st) {
    var x = Number(e.x) || 0, y = Number(e.y) || 0, w = Math.max(4, Number(e.w) || 128), h = Math.max(4, Number(e.h) || 100)
    var count = Math.max(1, Math.min(MAX_PARTICLES, Math.floor(Number(e.count) || 8)))
    var vx = Number(e.vx) || 0, vy = e.vy !== undefined ? Number(e.vy) : -16
    var sway = Number(e.sway) || 0, size = Math.max(1, Math.min(6, Number(e.size) || 2))
    var seed = Number(e.seed) || 1, shape = e.shape || "circle"
    var col = resolveColor(T, e.color, st, T.c.accent)
    var t = animTime(T, st)
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1
    for (var i = 0; i < count; i++) {
        var r1 = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; r1 -= Math.floor(r1)
        var r2 = Math.sin((i + 1) * 39.3468 + seed * 11.135) * 43758.5453; r2 -= Math.floor(r2)
        var r3 = 0.7 + 0.6 * ((i * 37 + seed * 13) % 10) / 10
        var px = x + (((r1 * w + vx * r3 * t) % w) + w) % w + (sway ? Math.sin(t * 2.4 + i * 1.9) * sway : 0)
        var py = y + (((r2 * h + vy * r3 * t) % h) + h) % h
        var sz = size * (0.75 + 0.5 * ((i + seed) % 2))
        if (shape === "ring") {
            ctx.beginPath(); ctx.arc(px, py, sz, 0, Math.PI * 2); ctx.stroke()
        } else if (shape === "square") {
            ctx.fillRect(Math.round(px - sz / 2), Math.round(py - sz / 2), Math.round(sz), Math.round(sz))
        } else {
            ctx.beginPath(); ctx.arc(px, py, sz / 2, 0, Math.PI * 2); ctx.fill()
        }
    }
}

// ---------- Element Executors ----------

function drawSignalEl(ctx, T, D, e, st) {
    var n = st.signal
    if (!n) return
    var x = Number(e.x) || 0, y = Number(e.y) || 0, w = Number(e.w) || 116
    var style = e.style || "vector"
    var col = resolveColor(T, e.color, st, T.c.text)
    var off = resolveColor(T, e.offColor, st, T.c.unlit)
    var muted = resolveColor(T, e.mutedColor, st, T.c.muted)
    var errCol = resolveColor(T, e.errColor, st, T.c.low)
    var bm = e.fontName && T.fonts[e.fontName] ? T.fonts[e.fontName] : null

    if (style === "pixel" && bm) {
        if (n.mobile === "plane") drawBitmapText(ctx, bm, "FLIGHT MODE", x, y, col, 1, 1, "left", "top")
        else if (n.mobile === "none") drawBitmapText(ctx, bm, D.latin(D.tr("NO SIM")), x, y, errCol, 1, 1, "left", "top")
        else if (n.mobile === "bars") {
            drawBitmapText(ctx, bm, D.latin(n.kind || "NET").slice(0, 3), x, y, col, 1, 1, "left", "top")
            for (var pb = 0; pb < 5; pb++) {
                ctx.fillStyle = pb < n.bars ? col : off
                var pbh = 3 + pb
                ctx.fillRect(x + 24 + pb * 4, y + 7 - pbh, 3, pbh)
            }
        }
        if (n.wifi > 0) {
            drawBitmapText(ctx, bm, "WF", x + w - 36, y, col, 1, 1, "left", "top")
            for (var pw = 0; pw < 3; pw++) {
                ctx.fillStyle = pw < n.wifi ? col : off
                ctx.fillRect(x + w - 19 + pw * 6, y + 1, 4, 6)
            }
        }
        return
    }

    if (style === "bars") {
        // Inline monospace status bar (network kind + 5 bars on left, WF:N/3 on right)
        ctx.font = "bold 10px monospace"; ctx.textBaseline = "middle"
        if (n.mobile === "plane") { ctx.fillStyle = col; ctx.textAlign = "left"; ctx.fillText("FLT MODE", x, y) }
        else if (n.mobile === "none") { ctx.fillStyle = errCol; ctx.textAlign = "left"; ctx.fillText(D.tr("NO SIM"), x, y) }
        else if (n.mobile === "bars") {
            var kind = n.kind || "NET"
            ctx.fillStyle = col; ctx.textAlign = "left"; ctx.fillText(kind, x, y)
            var bx = x + (kind.length + 1) * 6 + 2
            for (var tb = 0; tb < 5; tb++) {
                ctx.fillStyle = tb < n.bars ? col : off
                var tbh = 3 + tb * 2
                ctx.fillRect(bx + tb * 4, y + 5 - tbh, 3, tbh)
            }
        }
        if (n.wifi > 0) {
            ctx.fillStyle = resolveColor(T, e.wifiColor, st, T.c.warm)
            ctx.textAlign = "right"; ctx.fillText("WF:" + n.wifi + "/3", x + w, y)
        }
        return
    }

    // Smooth vector signal bars & Wi-Fi arcs
    if (n.mobile === "plane") {
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(x, y); ctx.lineTo(x + 12, y); ctx.moveTo(x + 6, y - 5); ctx.lineTo(x + 4, y + 5); ctx.moveTo(x + 1, y - 2); ctx.lineTo(x, y + 2)
        ctx.stroke(); ctx.restore()
    } else if (n.mobile === "none") {
        ctx.fillStyle = muted; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"
        ctx.fillText(D.tr("NO SIM"), x, y)
    } else if (n.mobile === "bars") {
        for (var i = 0; i < 5; i++) {
            var bh = 3 + i * 2.2
            ctx.fillStyle = i < n.bars ? col : off
            roundRect(ctx, x + i * 4.5, y + 6 - bh, 3, bh, 1); ctx.fill()
        }
        if (n.kind) {
            ctx.fillStyle = muted; ctx.font = "bold 9px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"
            ctx.fillText(n.kind, x + 25, y + 1)
        }
    }
    if (n.wifi > 0) {
        var wx = x + w - 7, wy = y + 5
        ctx.fillStyle = n.wifi >= 1 ? col : off
        ctx.beginPath(); ctx.arc(wx, wy, 1.5, 0, Math.PI * 2); ctx.fill()
        ctx.lineCap = "round"; ctx.lineWidth = 1.5
        for (var a = 1; a <= 2; a++) {
            ctx.strokeStyle = n.wifi >= a + 1 ? col : off
            ctx.beginPath(); ctx.arc(wx, wy, a * 3.5 + 1, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke()
        }
    }
}

function drawSkyEl(ctx, T, D, e, st) {
    var w = st.weather
    if (!w) return
    var cx = Number(e.cx) || 64, cy = Number(e.cy) || 34
    var k = D.sky(w.code), step = st.step || 0, style = e.style || "vector"
    var sunCol = resolveColor(T, e.sunColor, st, T.c.warn)
    var moonCol = resolveColor(T, e.moonColor, st, T.c.moon)
    var cloudCol = resolveColor(T, e.cloudColor, st, T.c.text)
    var mutedCol = resolveColor(T, e.mutedColor, st, T.c.muted)
    var rainCol = resolveColor(T, e.rainColor, st, T.c.accent)

    var picKey = k + (w.day ? "_day" : "_night")
    if (T.pictures[picKey] || (style === "pixel" && T.pictures[k])) {
        drawPicture(ctx, T, T.pictures[picKey] || T.pictures[k], cx, cy, e.picScale || e.scale || 1)
        return
    }
    if (style === "ascii") {
        var tag = k === "clear" ? (w.day ? "[SUN]" : "[MOON]") : (k === "partly" && !w.day ? "[MOON/CLD]" : "[" + k.toUpperCase() + "]")
        var col = k === "clear" ? (w.day ? sunCol : moonCol) : k === "storm" ? sunCol : k === "rain" ? rainCol : cloudCol
        ctx.fillStyle = col; ctx.font = "bold " + (e.size || 12) + "px monospace"
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tag, cx, cy)
        return
    }
    if (style === "blocky") {
        var anim = step % 4
        if (k === "clear") {
            if (w.day) {
                ctx.fillStyle = sunCol
                ctx.fillRect(cx - 8, cy - 6, 16, 14); ctx.fillRect(cx - 5, cy - 9, 10, 20)
                var d = anim < 2 ? 12 : 14
                ctx.fillRect(cx - 1, cy - d, 2, 4); ctx.fillRect(cx - 1, cy + d - 4, 2, 4)
                ctx.fillRect(cx - d - 2, cy, 4, 2); ctx.fillRect(cx + d - 2, cy, 4, 2)
            } else {
                var moon = [
                    "....####...",
                    "..#####....",
                    ".#####.....",
                    ".####......",
                    "####.......",
                    "####.......",
                    "####.......",
                    ".####.....#",
                    ".#####..###",
                    "..########.",
                    "....####..."
                ]
                ctx.fillStyle = moonCol
                for (var mr = 0; mr < moon.length; mr++)
                    for (var mc = 0; mc < moon[mr].length; mc++)
                        if (moon[mr].charAt(mc) === "#") ctx.fillRect(cx - 12 + mc * 2, cy - 11 + mr * 2, 2, 2)
                // Two tiny twinkling pixel stars
                ctx.fillStyle = anim < 2 ? cloudCol : mutedCol
                ctx.fillRect(cx + 9, cy - 8, 2, 2)
                ctx.fillStyle = anim >= 2 ? cloudCol : mutedCol
                ctx.fillRect(cx + 15, cy - 2, 2, 2)
            }
            return
        }
        if (k === "partly") {
            if (w.day) { ctx.fillStyle = sunCol; ctx.fillRect(cx + 8, cy - 10, 12, 10) }
            else {
                var m2 = ["...###.", ".####..", "####...", "###....", "####..#", ".#####.", "...###."]
                ctx.fillStyle = moonCol
                for (var m2r = 0; m2r < m2.length; m2r++)
                    for (var m2c = 0; m2c < m2[m2r].length; m2c++)
                        if (m2[m2r].charAt(m2c) === "#") ctx.fillRect(cx + 7 + m2c * 2, cy - 14 + m2r * 2, 2, 2)
            }
        }
        ctx.fillStyle = k === "snow" || k === "partly" ? cloudCol : mutedCol
        ctx.fillRect(cx - 18, cy - 2, 36, 10); ctx.fillRect(cx - 12, cy - 8, 22, 8)
        if (k === "fog") {
            ctx.fillStyle = rainCol
            for (var f = 0; f < 2; f++) ctx.fillRect(cx - 20 + ((anim + f) % 2) * 4, cy + 11 + f * 4, 36, 2)
        } else if (k === "rain" || k === "snow" || k === "storm") {
            ctx.fillStyle = k === "snow" ? cloudCol : rainCol
            for (var ri = 0; ri < 4; ri++) {
                var dy = (step + ri * 2) % 6
                ctx.fillRect(cx - 16 + ri * 10, cy + 10 + dy, 2, k === "snow" ? 2 : 4)
            }
            if (k === "storm" && step % 6 < 4) {
                ctx.fillStyle = sunCol
                ctx.fillRect(cx - 3, cy + 8, 5, 4); ctx.fillRect(cx - 5, cy + 12, 5, 4)
            }
        }
        return
    }

    // Smooth vector weather
    if (k === "clear") {
        if (w.day) {
            ctx.fillStyle = sunCol; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill()
            ctx.strokeStyle = sunCol; ctx.lineWidth = 2; ctx.lineCap = "round"
            var rot = (step % 8) * Math.PI / 16
            for (var i = 0; i < 8; i++) {
                var ang = rot + i * Math.PI / 4
                ctx.beginPath()
                ctx.moveTo(cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12)
                ctx.lineTo(cx + Math.cos(ang) * 15, cy + Math.sin(ang) * 15)
                ctx.stroke()
            }
        } else {
            ctx.fillStyle = moonCol; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = T.c.bg; ctx.beginPath(); ctx.arc(cx + 5, cy - 3, 8, 0, Math.PI * 2); ctx.fill()
        }
        return
    }
    if (k === "partly") {
        if (w.day) { ctx.fillStyle = sunCol; ctx.beginPath(); ctx.arc(cx + 9, cy - 6, 7, 0, Math.PI * 2); ctx.fill() }
        else {
            ctx.fillStyle = moonCol; ctx.beginPath(); ctx.arc(cx + 10, cy - 7, 7, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = T.c.bg; ctx.beginPath(); ctx.arc(cx + 13.5, cy - 9, 5.5, 0, Math.PI * 2); ctx.fill()
        }
    }
    ctx.fillStyle = (k === "storm" || k === "rain" || k === "fog") ? mutedCol : cloudCol
    ctx.beginPath()
    ctx.arc(cx - 8, cy, 7, 0, Math.PI * 2); ctx.arc(cx, cy - 4, 9, 0, Math.PI * 2); ctx.arc(cx + 9, cy, 7, 0, Math.PI * 2)
    ctx.fillRect(cx - 8, cy, 17, 7); ctx.fill()
    if (k === "rain" || k === "storm") {
        ctx.fillStyle = rainCol
        for (var vr = 0; vr < 3; vr++) { ctx.fillRect(cx - 9 + vr * 8, cy + 9 + ((step + vr * 2) % 6) * 1.6, 2, 4) }
        if (k === "storm" && step % 6 < 4) drawBolt(ctx, cx, cy + 14, 0.7, sunCol)
    } else if (k === "snow") {
        ctx.fillStyle = cloudCol
        for (var sn = 0; sn < 4; sn++) { ctx.fillRect(cx - 11 + sn * 7, cy + 9 + ((Math.floor(step / 2) + sn * 2) % 6) * 1.8, 2.5, 2.5) }
    } else if (k === "fog") {
        ctx.fillStyle = mutedCol; ctx.fillRect(cx - 14, cy + 11, 28, 2); ctx.fillRect(cx - 10, cy + 15, 20, 2)
    }
}

function drawBarEl(ctx, T, e, st) {
    var x = Number(e.x) || 0, y = Number(e.y) || 0, w = Number(e.w) || 80, h = Number(e.h) || 8
    var val = st.metrics[e.value]
    var frac = val !== undefined ? Math.max(0, Math.min(1, val)) : 0
    var col = resolveColor(T, e.color, st, T.c.accent)
    var off = resolveColor(T, e.offColor, st, T.c.unlit)
    var style = e.style || "pill"

    if (style === "battery") {
        var bCol = resolveColor(T, e.borderColor, st, st.flags.low ? T.c.low : T.c.muted)
        var lw = Number(e.strokeWidth) || 1.3, rad = Number(e.r) || 2.5
        ctx.strokeStyle = bCol; ctx.lineWidth = lw
        roundRect(ctx, x, y, w, h, rad); ctx.stroke()
        ctx.fillStyle = bCol
        var capW = Math.max(2.5, Math.round(h * 0.16)), capH = Math.max(4, Math.round(h * 0.44))
        roundRect(ctx, x + w + Math.max(1.5, lw), y + (h - capH) / 2, capW, capH, 1.5); ctx.fill()
        var pad = Math.max(2, Math.round(lw + 1.5))
        if (e.cells) {
            var cells = Math.max(2, Math.min(16, Math.round(e.cells))), gap = Number(e.gap) || 3
            var innerW = w - pad * 2, cw = Math.max(2, Math.floor((innerW - (cells - 1) * gap) / cells))
            var on = frac > 0 ? Math.max(1, Math.round(frac * cells)) : 0
            for (var i = 0; i < cells; i++) {
                ctx.fillStyle = i < on ? col : off
                ctx.fillRect(x + pad + i * (cw + gap), y + pad, cw, h - pad * 2)
            }
        } else {
            var fw = Math.max(2, Math.round((w - pad * 2) * frac))
            ctx.fillStyle = col
            roundRect(ctx, x + pad, y + pad, fw, h - pad * 2, Math.max(1, rad - 1)); ctx.fill()
        }
        return
    }

    if (style === "verticalBattery") {
        var vbCol = resolveColor(T, e.borderColor, st, col)
        ctx.strokeStyle = vbCol; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h)
        ctx.fillStyle = vbCol; ctx.fillRect(x + Math.round(w * 0.28), y - 6, Math.round(w * 0.44), 6)
        var segs = Math.max(4, Math.min(16, Math.round(e.cells || 10))), filled = Math.round(frac * segs)
        var pulse = e.pulse ? Math.floor(((st.t || 0) * 6) % Math.max(1, filled + 2)) : -1
        var stepY = (h - 8) / segs, sh = Math.max(2, stepY - 2.5)
        for (var vi = 0; vi < segs; vi++) {
            var sy = y + h - 5 - (vi + 1) * stepY + 2
            if (vi < filled) ctx.fillStyle = (!st.flags.full && vi === pulse) ? resolveColor(T, e.pulseColor, st, T.c.text) : col
            else if (e.pulse && !st.flags.full && vi === filled && ((st.t || 0) % 1.0) < 0.5) ctx.fillStyle = T.c.warn
            else ctx.fillStyle = off
            ctx.fillRect(x + 4, sy, w - 8, sh)
        }
        return
    }

    if (style === "blocks") {
        var nCells = Math.max(4, Math.min(20, Math.round(e.cells || 12)))
        var bGap = e.gap !== undefined ? Number(e.gap) : 2
        var cellW = Math.max(2, Math.floor((w - (nCells - 1) * bGap) / nCells))
        var lit = frac > 0 ? Math.max(e.minLit || 0, Math.round(frac * nCells)) : 0
        if (e.borderColor) {
            ctx.strokeStyle = resolveColor(T, e.borderColor, st, T.c.border); ctx.lineWidth = 1
            ctx.strokeRect(x - 2.5, y - 2.5, w + 5, h + 5)
        }
        var bp = e.pulse ? Math.floor(((st.t || 0) * 6) % Math.max(1, lit + 2)) : -1
        for (var bi = 0; bi < nCells; bi++) {
            if (bi < lit) ctx.fillStyle = (!st.flags.full && bi === bp) ? resolveColor(T, e.pulseColor, st, T.c.text) : col
            else if (e.pulse && !st.flags.full && bi === lit && ((st.t || 0) % 1.0) < 0.5) ctx.fillStyle = resolveColor(T, e.blinkColor, st, col)
            else ctx.fillStyle = off
            ctx.fillRect(x + bi * (cellW + bGap), y, cellW, h)
        }
        return
    }

    // Smooth pill bar
    var r = e.r !== undefined ? Number(e.r) : Math.floor(h / 2)
    roundRect(ctx, x, y, w, h, r); ctx.fillStyle = off; ctx.fill()
    if (frac > 0) {
        roundRect(ctx, x, y, Math.max(r * 2 || 3, Math.round(w * frac)), h, r); ctx.fillStyle = col; ctx.fill()
    }
}

function clipCols(s, cols) {
    if (s.length <= cols) return s
    return s.slice(0, Math.max(1, cols - 2)).replace(/[ .]*$/, "") + ".."
}

function estCharW(ch, size, bold, mono) {
    var cc = ch.charCodeAt(0)
    if (cc >= 0xE000 && cc < 0xE080) return Math.max(10, Math.round(size * 0.95))
    if (mono) return size * (bold ? 0.63 : 0.61)
    var f = 0.56
    if (ch === " ") f = 0.30
    else if ("iIl1.,!|:;'`".indexOf(ch) >= 0) f = 0.30
    else if ("fjt()[]{}-/\\\"".indexOf(ch) >= 0) f = 0.40
    else if ("mwMW@#%&".indexOf(ch) >= 0) f = 0.86
    else if (ch >= "A" && ch <= "Z") f = 0.68
    return size * f * (bold ? 1.07 : 1.0)
}
function estTextW(s, size, bold, mono) {
    var w = 0
    for (var i = 0; i < s.length; i++) w += estCharW(s.charAt(i), size, bold, mono)
    return w
}
function clipEst(s, maxW, size, bold, mono) {
    if (estTextW(s, size, bold, mono) <= maxW) return s
    var dots = "..", dw = estTextW(dots, size, bold, mono)
    while (s.length > 1 && estTextW(s, size, bold, mono) + dw > maxW) s = s.slice(0, -1)
    return s.replace(/[ .]*$/, "") + dots
}
function wrapEst(s, maxW, size, bold, mono, maxLines) {
    var words = s.replace(/\s+/g, " ").trim().split(" "), out = [], line = ""
    function pushLine(ln, hasMore) {
        if (maxLines && out.length + 1 >= maxLines && hasMore) {
            out.push(clipEst(ln + "..", maxW, size, bold, mono))
            return true
        }
        out.push(ln)
        return !!(maxLines && out.length >= maxLines)
    }
    for (var i = 0; i < words.length; i++) {
        var w = words[i]
        if (!w) continue
        var test = line ? line + " " + w : w
        if (estTextW(test, size, bold, mono) <= maxW) { line = test; continue }
        if (line) {
            if (pushLine(line, true)) return out
            line = ""
        }
        while (estTextW(w, size, bold, mono) > maxW && w.length > 1) {
            var cut = 1
            while (cut < w.length && estTextW(w.slice(0, cut + 1), size, bold, mono) <= maxW) cut++
            if (pushLine(w.slice(0, cut), true)) return out
            w = w.slice(cut)
        }
        line = w
    }
    if (line && (!maxLines || out.length < maxLines)) out.push(line)
    return out
}

function wrapMsgText(T, D, e, raw, maxW, maxLines) {
    var isBm = e.font === "bitmap" && e.fontName && T.fonts[e.fontName]
    var src = (e.emojis && D.mapEmojis) ? D.mapEmojis(raw) : String(raw || "")
    var text = isBm || e.uppercase ? (e.emojis ? src.toUpperCase() : D.latin(src)) : src
    text = text.replace(/\s+/g, " ").trim()
    if (!text) return []
    if (isBm) {
        var bm = T.fonts[e.fontName]
        var cols = Math.max(4, Math.floor(maxW / (bm.width + 1)))
        var all = wrapBitmap(text, cols, maxLines ? maxLines + 1 : 0)
        if (maxLines && all.length > maxLines) {
            all = all.slice(0, maxLines)
            all[maxLines - 1] = clipCols(all[maxLines - 1] + "..", cols)
        }
        return all
    }
    return wrapEst(text, maxW, Number(e.size) || 11, !!e.bold, e.font === "mono", maxLines)
}

function findMessagesEl(T, hasGroup) {
    if (!T || !T.screens || !T.screens.textPage) return null
    var list = T.screens.textPage, st = { flags: { group: !!hasGroup } }
    for (var i = 0; i < list.length; i++) {
        if (list[i].type === "messages" && evalWhen(list[i].when, st)) return list[i]
    }
    return null
}

function layoutMessages(T, D, hasGroup, rawList, rawBody) {
    var e = findMessagesEl(T, hasGroup)
    if (!e) return null
    var w = Number(e.w) || 116, h = Number(e.h) || 104
    var isBm = e.font === "bitmap" && e.fontName && T.fonts[e.fontName]
    var step = Number(e.lineHeight) || (isBm ? 12 : 15)
    var perPage = Math.max(2, Math.floor(h / step))
    var most = perPage * 3
    var markIndent = isBm ? 7 : 6

    if (rawList && rawList.length > 1) {
        var availW = Math.max(24, w - markIndent)
        var blocks = [], sum = 0, i
        for (i = rawList.length - 1; i >= 0 && sum < most; i--) {
            var wrapped = wrapMsgText(T, D, e, rawList[i], availW, most)
            blocks.unshift(wrapped)
            sum += wrapped.length
        }
        function place(whole) {
            var o = { rows: [], at: [], many: 0 }
            for (var bi = 0; bi < blocks.length; bi++) {
                var l = blocks[bi]
                var used = o.rows.length % perPage
                if (whole && used && l.length > 0 && l.length <= perPage && used + l.length > perPage) {
                    for (; used < perPage; used++) o.rows.push({ text: "", first: false })
                }
                o.at.push(Math.floor(o.rows.length / perPage))
                if (l.length) o.many++
                for (var li = 0; li < l.length; li++) o.rows.push({ text: l[li], first: li === 0 })
            }
            o.parts = Math.max(1, Math.ceil(o.rows.length / perPage))
            return o
        }
        var r = place(true)
        if (r.parts > 3) r = place(false)
        while (r.parts > 3 && blocks.length > 0) {
            var over = r.rows.length - most
            var firstBlk = blocks[0]
            var stay = firstBlk.length - over
            if (stay > 0) {
                blocks[0] = firstBlk.slice(0, stay)
                var lastIdx = stay - 1
                if (isBm) {
                    var cols = Math.max(4, Math.floor(availW / (T.fonts[e.fontName].width + 1)))
                    blocks[0][lastIdx] = clipCols(blocks[0][lastIdx] + "..", cols)
                } else {
                    blocks[0][lastIdx] = clipEst(blocks[0][lastIdx] + "..", availW, Number(e.size) || 11, !!e.bold, e.font === "mono")
                }
            } else {
                blocks.shift()
            }
            r = place(false)
        }
        var skipped = rawList.length - blocks.length
        for (i = 0; i < skipped; i++) r.at.unshift(0)
        for (i = 0; i < r.at.length; i++) r.at[i] = Math.min(r.at[i], r.parts - 1)
        return { rows: r.rows, perPage: perPage, parts: r.parts, at: r.at, multi: r.many > 1, markIndent: markIndent }
    }

    var single = wrapMsgText(T, D, e, rawBody, w, most)
    var sRows = []
    for (var si = 0; si < single.length; si++) sRows.push({ text: single[si], first: false })
    var sParts = Math.max(1, Math.ceil(sRows.length / perPage))
    return { rows: sRows, perPage: perPage, parts: sParts, at: null, multi: false, markIndent: 0 }
}

function drawMessagesEl(ctx, T, D, e, st) {
    var l = st.letter
    if (!l) return
    var x = Number(e.x) || 6, y = Number(e.y) || 26, w = Number(e.w) || 116
    var col = resolveColor(T, e.color, st, T.c.text)
    var markCol = resolveColor(T, e.markerColor, st, T.c.accent)
    var isBm = e.font === "bitmap" && e.fontName && T.fonts[e.fontName]
    var bm = isBm ? T.fonts[e.fontName] : null
    var step = Number(e.lineHeight) || (isBm ? 12 : 15)
    var lay = l.themeLayout || layoutMessages(T, D, !!l.rawGroup, l.rawList, l.rawBody)
    if (!lay) return
    var perPage = lay.perPage
    var rows = lay.rows
    var multi = !!lay.multi
    var indent = multi ? lay.markIndent : 0
    var availW = Math.max(24, w - indent)
    var page = Math.min(st.part || 0, Math.max(0, lay.parts - 1))
    var start = page * perPage
    for (var i = 0; i < perPage && start + i < rows.length; i++) {
        var item = rows[start + i], ry = y + i * step
        if (!item.text) continue
        var tx = x + indent
        if (multi && item.first) {
            ctx.fillStyle = markCol
            ctx.fillRect(x, isBm ? ry + 1 : ry - 3, isBm ? 4 : 3, isBm ? 5 : 6)
        }
        if (isBm) drawBitmapText(ctx, bm, item.text, tx, ry, col, 1, 1, "left", "top", e.emojis ? D : null)
        else {
            var sz = Number(e.size) || 11
            ctx.fillStyle = col; ctx.font = (e.bold ? "bold " : "") + sz + "px " + (e.font === "mono" ? "monospace" : "sans-serif")
            if (e.emojis) drawInlineText(ctx, D, item.text, tx, ry, "left", "middle", col, sz)
            else {
                ctx.textAlign = "left"; ctx.textBaseline = "middle"
                ctx.fillText(D.ellipsis(ctx, item.text, availW), tx, ry)
            }
        }
    }
}

function drawElement(ctx, T, D, e, st) {
    if (!evalWhen(e.when, st) || !evalSkit(e, st)) return
    var tr = evalAnim(e, T, st)
    if (!tr.visible) return
    var type = e.type
    ctx.globalAlpha = tr.alpha

    if (type === "rect") {
        var rx = tr.x, ry = tr.y, rw = Number(e.w) || 0, rh = Number(e.h) || 0
        roundRect(ctx, rx, ry, rw, rh, Number(e.r) || 0)
        if (e.fill) { ctx.fillStyle = resolveColor(T, e.fill, st, T.c.surface); ctx.fill() }
        if (e.stroke) { ctx.strokeStyle = resolveColor(T, e.stroke, st, T.c.border); ctx.lineWidth = Number(e.strokeWidth) || 1; ctx.stroke() }
    } else if (type === "circle") {
        ctx.beginPath(); ctx.arc(tr.cx, tr.cy, Number(e.r) || 2, 0, Math.PI * 2)
        if (e.fill) { ctx.fillStyle = resolveColor(T, e.fill, st, T.c.accent); ctx.fill() }
        if (e.stroke) { ctx.strokeStyle = resolveColor(T, e.stroke, st, T.c.border); ctx.lineWidth = Number(e.strokeWidth) || 1; ctx.stroke() }
    } else if (type === "grid") {
        drawGridEl(ctx, T, e, st, tr)
    } else if (type === "meter") {
        drawMeterEl(ctx, T, D, e, st, tr)
    } else if (type === "sprite") {
        drawSpriteEl(ctx, T, e, st, tr)
    } else if (type === "particles") {
        drawParticlesEl(ctx, T, e, st)
    } else if (type === "text") {
        var s = formatText(e.text, st, D)
        if (e.emojis && D.mapEmojis) s = D.mapEmojis(s)
        else s = s.replace(/[\uE000-\uE0FF]+/g, "")
        if (e.uppercase || e.font === "bitmap") s = e.emojis ? s.toUpperCase() : D.latin(s)
        if (e.clip) s = clipLen(s, Math.floor(Number(e.clip)))
        if (e.padR) s = padR(s, Math.floor(Number(e.padR)))
        if (e.prefix) s = String(e.prefix) + s
        if (e.suffix) s = s + String(e.suffix)
        var col = resolveColor(T, e.color, st, T.c.text)
        var align = e.align || "center", base = e.baseline || "middle"
        var tx = tr.x, ty = tr.y
        var lim = Number(e.maxLines) || 1
        var wrapCap = e.scroll ? (lim + 6) : lim
        if (e.font === "bitmap" && e.fontName && T.fonts[e.fontName]) {
            var bm = T.fonts[e.fontName], sx = Number(e.scaleX) || Number(e.scale) || 1, sy = Number(e.scaleY) || sx
            if (lim > 1) {
                var cols = Math.max(4, Math.floor((Number(e.maxW) || 112) / ((bm.width + 1) * sx)))
                var bl = wrapBitmap(s, cols, wrapCap)
                if (e.scroll && bl.length > lim) {
                    var bOff = (st.from || 0) % (bl.length - lim + 1)
                    bl = bl.slice(bOff, bOff + lim)
                }
                var blh = Number(e.lineHeight) || (bm.height * sy + 4)
                var by0 = e.vcenter ? (ty - ((bl.length - 1) * blh) / 2) : ty
                for (var bi = 0; bi < bl.length; bi++) drawBitmapText(ctx, bm, bl[bi], tx, by0 + bi * blh, col, sx, sy, align, base, e.emojis ? D : null)
            } else {
                drawBitmapText(ctx, bm, s, tx, ty, col, sx, sy, align, base, e.emojis ? D : null)
            }
        } else {
            var fam = e.font === "mono" ? "monospace" : "sans-serif"
            var sz = Math.round(Number(e.size) || 11)
            var fspec = (e.bold !== false ? "bold " : "") + sz + "px " + fam
            ctx.font = fspec; ctx.textAlign = align; ctx.textBaseline = base
            if (lim > 1) {
                var wl = D.wrapText(ctx, s, Number(e.maxW) || 112, wrapCap)
                if (e.scroll && wl.length > lim) {
                    var wOff = (st.from || 0) % (wl.length - lim + 1)
                    wl = wl.slice(wOff, wOff + lim)
                }
                var wlh = Number(e.lineHeight) || Math.round(sz * 1.35)
                var wy0 = e.vcenter ? (ty - ((wl.length - 1) * wlh) / 2) : ty
                ctx.fillStyle = col
                for (var wi = 0; wi < wl.length; wi++) {
                    if (e.emojis) drawInlineText(ctx, D, wl[wi], tx, wy0 + wi * wlh, align, base, col, sz)
                    else ctx.fillText(wl[wi], tx, wy0 + wi * wlh)
                }
            } else {
                var needsInline = e.emojis || s.indexOf("\u0001") >= 0
                if (e.maxW && !needsInline) s = D.ellipsis(ctx, s, Number(e.maxW))
                if (e.glowColor && !e.emojis) {
                    ctx.globalAlpha = 0.24
                    drawInlineText(ctx, D, s, tx + 1, ty + 1, align, base, resolveColor(T, e.glowColor, st, col), sz)
                    ctx.globalAlpha = tr.alpha
                }
                if (needsInline) drawInlineText(ctx, D, s, tx, ty, align, base, col, sz)
                else { ctx.fillStyle = col; ctx.fillText(s, tx, ty) }
            }
        }
    } else if (type === "7seg") {
        var segStr = formatText(e.text, st, D)
        var onC = resolveColor(T, e.color, st, T.c.accent), offC = resolveColor(T, e.offColor, st, T.c.unlit)
        var colonOn = e.colonWhen ? evalWhen(e.colonWhen, st) : true
        drawSegString(ctx, segStr, Number(e.cx) || 64, Number(e.cy) || 74, Number(e.dw) || 22, Number(e.dh) || 44, Number(e.dt) || 4, onC, offC, colonOn, e.align || "center")
    } else if (type === "bar") {
        drawBarEl(ctx, T, e, st)
    } else if (type === "ring") {
        var rv = st.metrics[e.value], rfrac = rv !== undefined ? Math.max(0, Math.min(1, rv)) : 0
        var rcx = Number(e.cx) || 64, rcy = Number(e.cy) || 66, rr = Number(e.r) || 40
        var rStart = -Math.PI / 2, rEnd = rStart + Math.PI * 2 * rfrac
        ctx.strokeStyle = resolveColor(T, e.offColor, st, T.c.surface); ctx.lineWidth = Number(e.width) || 6
        ctx.beginPath(); ctx.arc(rcx, rcy, rr, 0, Math.PI * 2); ctx.stroke()
        if (rfrac > 0) {
            ctx.strokeStyle = resolveColor(T, e.color, st, T.c.warn); ctx.lineCap = "round"
            ctx.beginPath(); ctx.arc(rcx, rcy, rr, rStart, rEnd); ctx.stroke()
        }
        if (e.cometColor && !st.flags.full && rfrac > 0.04) {
            var pa = rStart + (rEnd - rStart) * (((st.t || 0) % 1.8) / 1.8)
            ctx.fillStyle = resolveColor(T, e.cometColor, st, T.c.text)
            ctx.beginPath(); ctx.arc(rcx + Math.cos(pa) * rr, rcy + Math.sin(pa) * rr, 3, 0, Math.PI * 2); ctx.fill()
        }
    } else if (type === "signal") {
        drawSignalEl(ctx, T, D, e, st)
    } else if (type === "sky") {
        drawSkyEl(ctx, T, D, e, st)
    } else if (type === "icon") {
        var ik = e.kind || ""
        if (ik === "app" && st.app && D.sign(st.app)) {
            D.drawSign(ctx, st.app, Number(e.x) || 51, Number(e.y) || 34, Number(e.scale) || 1, resolveColor(T, e.color, st, st.colors.app))
        } else if (ik === "bolt") {
            drawBolt(ctx, Number(e.cx) || 64, Number(e.cy) || 49, Number(e.scale) || 1, resolveColor(T, e.color, st, T.c.warn))
        } else if (ik === "handset") {
            drawHandset(ctx, Number(e.cx) || 64, Number(e.cy) || 46, Number(e.scale) || 1, resolveColor(T, e.color, st, T.c.ok))
        } else if (ik === "emoji" && (e.emoji || e.code) && D.drawEmoji) {
            D.drawEmoji(ctx, e.emoji || e.code, tr.cx || tr.x || 64, tr.cy || tr.y || 48, Number(e.scale) || 2, e.centered !== false, e.color ? resolveColor(T, e.color, st, T.c.text) : null, { flipX: tr.flipX, flipY: tr.flipY, rot: tr.rot })
        } else if (ik === "picture" && e.name && T.pictures[String(e.name).toLowerCase()]) {
            drawPicture(ctx, T, T.pictures[String(e.name).toLowerCase()], tr.cx || 64, tr.cy || 48, Number(e.scale) || 2, {
                centered: e.centered !== false, flipX: tr.flipX, flipY: tr.flipY, rot: tr.rot, remap: e.remap, st: st
            })
        }
    } else if (type === "messages") {
        drawMessagesEl(ctx, T, D, e, st)
    }

    ctx.globalAlpha = 1
}

function renderScene(ctx, T, D, screenName, st) {
    var list = T.screens[screenName]
    if (!list) return false
    ctx.save()
    ctx.fillStyle = T.c.bg
    ctx.fillRect(0, 0, 128, 160)
    var i
    for (i = 0; i < T.common.length; i++) drawElement(ctx, T, D, T.common[i], st)
    for (i = 0; i < list.length; i++) drawElement(ctx, T, D, list[i], st)
    if (T.scanlines > 0) {
        ctx.fillStyle = "rgba(0,0,0," + T.scanlines + ")"
        for (var y = 0; y < 160; y += 2) ctx.fillRect(0, y, 128, 1)
    }
    ctx.restore()
    return true
}

// ---------- State Builders for the 11 Lights Screens ----------

function baseState(T, D, time, level, t, wake, wallT, nightHint, weatherHint) {
    var lvl = level !== undefined && level !== null ? level : -1
    var low = lvl >= 0 && lvl <= 15, full = lvl >= 100
    var hr = time ? time.getHours() : 12
    var w = (weatherHint && typeof weatherHint === "object") ? weatherHint : null
    var hasW = !!(w && typeof w.code === "number")
    var isNight = (nightHint === true || nightHint === false) ? nightHint : (w && typeof w.day === "boolean") ? !w.day : (hr < 6 || hr >= 20)
    var k = hasW ? D.sky(w.code) : ""
    var skyLabel = hasW ? (k === "clear" ? (isNight ? "NIGHT" : "CLEAR") : k.toUpperCase()) : ""
    var h = time ? D.hour(hr) : "", m = time ? D.two(time.getMinutes()) : ""
    var wk = wake || 0
    var skit = T.skits > 0 ? ((T.skitBy === "minute" && time ? time.getMinutes() : wk) % T.skits) : 0
    return {
        t: t || 0, wallT: wallT, wake: wk, skit: skit, step: Math.floor((t || 0) * 4), signal: null, weather: hasW ? w : null, letter: null, part: 0, app: "",
        metrics: { level: lvl >= 0 ? lvl / 100 : 0, rest: 1, volume: 0, countdown: 0 },
        flags: {
            level: lvl >= 0, low: low, full: full, shortHour: h.length === 1, alert: false, colon: true, blink: true,
            night: isNight, day: !isNight,
            weather: hasW, here: !!(w && w.here), city: !!(w && w.city),
            clear: !hasW || k === "clear", partly: hasW && k === "partly", cloud: hasW && k === "cloud",
            fog: hasW && k === "fog", rain: hasW && k === "rain", snow: hasW && k === "snow", storm: hasW && k === "storm",
            cloudy: hasW && (k === "cloud" || k === "fog" || k === "rain" || k === "snow" || k === "storm"),
            wet: hasW && (k === "rain" || k === "storm")
        },
        vars: {
            clock: time ? D.clock(time) : "",
            hour: h,
            minute: m,
            sep: ":",
            day: time ? D.day(time) : "",
            level: lvl >= 0 ? String(lvl) : "--",
            pct: lvl >= 0 ? (lvl + "%") : "--%",
            temp: (hasW && w.now !== undefined) ? String(w.now) : "",
            high: (hasW && w.high !== undefined) ? String(w.high) : "",
            low: (hasW && w.low !== undefined) ? String(w.low) : "",
            city: (w && w.city) || "",
            cityMark: (w && w.here) ? "*" : "",
            cityDot: (w && w.here) ? "\u2022 " : "",
            sky: skyLabel,
            skyCode2: skyLabel.slice(0, 2)
        },
        colors: {
            bat: low ? T.c.low : lvl >= 80 ? T.c.ok : T.c.accent,
            batVfd: low ? T.c.low : T.c.accent,
            charge: full ? T.c.ok : T.c.warn,
            chargeAlarm: full ? T.c.ok : T.c.alarm,
            app: T.c.accent,
            news: T.c.accent,
            borderState: T.c.border,
            rail0State: T.c.rail0,
            rail1State: T.c.rail1,
            rail2State: T.c.rail2,
            colon: T.c.accent
        }
    }
}

function setAlertColors(T, st, on, col) {
    st.flags.alert = !!on
    if (on) {
        var ac = col || T.c.low
        st.colors.borderState = ac
        st.colors.rail0State = ac
        st.colors.rail1State = ac
        st.colors.rail2State = T.c.warn
    }
}

function face(ctx, T, D, time, level, colon, n, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, time, level, t, wake, wallT, nightHint, weatherHint)
    st.signal = n
    st.flags.signal = !!n
    st.flags.colon = !!colon
    st.flags.blink = !!colon
    st.vars.sep = colon ? ":" : "\u0001"
    st.colors.colon = colon ? T.c.accent : T.c.unlit
    return renderScene(ctx, T, D, "face", st)
}

function charge(ctx, T, D, time, level, t, wake, wallT, nightHint, weatherHint) {
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level))
    var st = baseState(T, D, time, pct, t, wake, wallT, nightHint, weatherHint)
    st.flags.blink = Math.floor(st.t * 2) % 2 === 0
    st.vars.chargeLabel = pct >= 100 ? "FULL" : "CHARGING"
    return renderScene(ctx, T, D, "charge", st)
}

function battery(ctx, T, D, time, level, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, time, level, t, wake, wallT, nightHint, weatherHint)
    setAlertColors(T, st, true, T.c.low)
    return renderScene(ctx, T, D, "battery", st)
}

function callBig(ctx, T, D, time, line, blink, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, time, -1, t, wake, wallT, nightHint, weatherHint)
    st.flags.call = true; st.flags.blink = !!blink
    st.vars.who = String(line || "")
    st.vars.group = ""; st.vars.many = ""; st.vars.app = ""
    st.vars.kindLabel = D.tr("Incoming call")
    st.colors.news = T.c.ok
    st.colors.borderState = blink ? T.c.ok : T.c.border
    if (hasScreen(T, "call")) return renderScene(ctx, T, D, "call", st)
    return renderScene(ctx, T, D, "news", st)
}

function news(ctx, T, D, kind, time, lines, from, many, tint, blink, app, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, time, -1, t, wake, wallT, nightHint, weatherHint)
    st.from = from || 0
    var isCall = kind === "call", isMissed = kind === "missed", isMsg = kind === "message"
    st.app = app || ""
    st.flags.call = isCall; st.flags.missed = isMissed; st.flags.message = isMsg
    st.flags.blink = !!blink; st.flags.many = !!many
    st.flags.group = !!(lines && lines.rawGroup)
    st.flags.appSign = isMsg && !!D.sign(st.app)
    st.vars.group = (lines && lines.rawGroup) || ""
    st.vars.who = (lines && lines.rawWho) || (lines && lines.who ? lines.who.join(" ") : "")
    st.vars.many = many ? String(many) : ""
    st.vars.app = st.app
    st.vars.kindLabel = isMsg ? (st.app || D.tr("New message")) : isMissed ? D.tr("Missed call") : D.tr("Incoming call")
    st.colors.app = D.appTint(st.app, tint || T.c.accent)
    st.colors.news = isCall ? T.c.ok : isMissed ? T.c.low : st.colors.app
    if (isMissed) setAlertColors(T, st, true, T.c.low)
    else if (isCall && blink) st.colors.borderState = T.c.ok
    return renderScene(ctx, T, D, "news", st)
}

function textPage(ctx, T, D, time, l, part, age, tint, app, nightHint, weatherHint) {
    var st = baseState(T, D, time, -1, 0, 0, undefined, nightHint, weatherHint)
    st.letter = l; st.part = part || 0; st.app = app || ""
    st.flags.group = !!(l && l.rawGroup)
    st.flags.pages = !!(l && l.parts > 1)
    st.flags.appSign = !!D.sign(st.app)
    st.vars.sender = (l && (l.rawWho || l.head)) || D.tr("New message")
    st.vars.group = (l && l.rawGroup) || ""
    st.vars.header = (l && (l.rawGroup || l.rawWho)) || D.clock(time)
    st.vars.age = age || ""
    st.vars.pageNum = String((part || 0) + 1)
    st.vars.pageCount = String((l && l.parts) || 1)
    st.vars.pageFrac = st.vars.pageNum + "/" + st.vars.pageCount
    st.colors.app = D.appTint(st.app, tint || T.c.accent)
    return renderScene(ctx, T, D, "textPage", st)
}

function clear(ctx, T, D, lines, done, rest, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, null, -1, t, wake, wallT, nightHint, weatherHint)
    st.flags.done = !!done
    st.flags.rest = rest !== undefined
    st.flags.group = !!(lines && lines.rawGroup)
    st.metrics.rest = rest !== undefined ? Math.max(0, Math.min(1, rest)) : 1
    st.vars.who = (lines && lines.rawWho) || (lines && lines.who ? lines.who.join(" ") : "")
    st.vars.group = (lines && lines.rawGroup) || ""
    st.vars.clearLabel = D.tr("CLEAR?")
    st.vars.clearedLabel = D.tr("CLEARED")
    st.vars.yesLabel = D.tr("YES")
    st.vars.noLabel = D.tr("NO")
    if (done) st.colors.borderState = T.c.ok
    else setAlertColors(T, st, true, T.c.low)
    return renderScene(ctx, T, D, "clear", st)
}

function music(ctx, T, D, time, lines, from, skip, loud, most, mode, playing, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, time, -1, t, wake, wallT, nightHint, weatherHint)
    st.from = from || 0
    var isVol = loud >= 0 && most > 0
    var m = mode || "track"
    st.flags.volume = isVol; st.flags.pause = !isVol && m === "pause"
    st.flags.seek = !isVol && m === "seek"; st.flags.track = !isVol && m !== "pause" && m !== "seek"
    st.flags.playing = playing !== false
    st.metrics.volume = isVol ? (loud / most) : 0
    var song = D.cleanSong(lines && lines.rawSong, lines && lines.rawArtist)
    var artist = D.cleanBand(lines && lines.rawArtist)
    st.flags.artist = !!artist
    st.vars.song = song || D.tr("MUSIC")
    st.vars.artist = artist
    st.vars.vol = String(Math.max(0, loud))
    st.vars.volMax = String(Math.max(1, most))
    st.vars.playLabel = playing === false ? "PLAY" : "PAUSE"
    st.vars.musicBadge = isVol ? ("VOL " + loud + "/" + most) : m === "pause" ? (playing === false ? "PAUSED" : "PLAYING") : m === "seek" ? "<< SEEK >>" : "|< TRACK >|"
    st.colors.skipPrev = skip < 0 ? T.c.warn : T.c.text
    st.colors.skipNext = skip > 0 ? T.c.warn : T.c.text
    st.colors.skipPlay = skip ? T.c.warn : T.c.ok
    st.colors.musicAccent = skip ? T.c.warn : (m === "pause" ? T.c.ok : T.c.accent)
    return renderScene(ctx, T, D, "music", st)
}

function weather(ctx, T, D, w, step, t, wake, wallT) {
    var st = baseState(T, D, null, -1, t !== undefined ? t : ((step || 0) / 4), wake, wallT, !w.day, w)
    st.step = step || 0
    return renderScene(ctx, T, D, "weather", st)
}

function alarm(ctx, T, D, h, m, below, rings, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, null, -1, t, wake, wallT, nightHint, weatherHint)
    st.flags.ringing = !!rings; st.flags.blink = !!rings
    st.vars.alarmHour = D.hour(h); st.vars.alarmMinute = D.two(m)
    st.vars.alarmTime = st.vars.alarmHour + ":" + st.vars.alarmMinute
    st.vars.alarmBelow = D.tr(below)
    st.vars.alarmLabel = D.tr("ALARM")
    st.colors.ringing = rings ? T.c.warn : T.c.alarm
    if (rings) setAlertColors(T, st, true, T.c.warn)
    return renderScene(ctx, T, D, "alarm", st)
}

function countdown(ctx, T, D, left, t, wake, wallT, nightHint, weatherHint) {
    var st = baseState(T, D, null, -1, t, wake, wallT, nightHint, weatherHint)
    st.metrics.countdown = Math.min(10, Math.max(0, left)) / 10
    st.flags.blink = left % 2 === 0
    st.vars.seconds = String(left)
    st.vars.mod16 = String(left % 16)
    return renderScene(ctx, T, D, "countdown", st)
}

    return {
      parseConfig: parseConfig,
      layoutMessages: layoutMessages,
      face: face, charge: charge, battery: battery, callBig: callBig,
      news: news, textPage: textPage, clear: clear, music: music,
      weather: weather, alarm: alarm, countdown: countdown
    };
  })();
// Shared drawing for the front screen. Everything sits on whole pixels of the 128 x 160 panel.
// Built-in palette ("Dots"); an optional external JSON theme may override Phase 1 colors or Phase 2 layout/style.

var DEFAULTS = {
    background: "#000000", grid: "#1b1b1b", unlit: "#3a3a3a",
    text: "#ffffff", muted: "#a8a8a8", accent: "#5ab9ff",
    ok: "#18c418", warn: "#f5c000", alarm: "#ff9a3c",
    low: "#ff5040", warm: "#ff7a5c", moon: "#ffd8a0"
}
var BG = DEFAULTS.background, GRID = DEFAULTS.grid, UNLIT = DEFAULTS.unlit
var WHITE = DEFAULTS.text, GREY = DEFAULTS.muted, LOW = DEFAULTS.low, WARM = DEFAULTS.moon
var BLUE = DEFAULTS.accent, CORAL = DEFAULTS.warm, YELLOW = DEFAULTS.warn, GREEN = DEFAULTS.ok
var AMBER = DEFAULTS.alarm, WARN_RGB = [245, 192, 0], APP_TINTS = {}
var THEME_MAX_BYTES = 131072
var WAKE_COUNT = 0
var WALL_T = undefined
var NIGHT_HINT = null
var WEATHER_HINT = null
function setWake(n) { WAKE_COUNT = Math.max(0, Math.floor(Number(n) || 0)) }
function setWallTime(sec) { WALL_T = (sec === undefined || sec === null) ? undefined : Number(sec) }
function setNight(v) { NIGHT_HINT = (v === true || v === false) ? v : null }
function setWeather(w) { WEATHER_HINT = (w && typeof w === "object") ? w : null }
function themeFps() { return richTheme && richTheme.fps ? richTheme.fps : 0 }
function themeSkits() { return richTheme && richTheme.skits ? richTheme.skits : 0 }
var richTheme = null

function hexRgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
}
function pickHex(obj, key, fallback) {
    var v = obj && typeof obj[key] === "string" ? obj[key].trim() : ""
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : fallback
}
function applyPalette(c) {
    BG = pickHex(c, "background", DEFAULTS.background)
    GRID = pickHex(c, "grid", DEFAULTS.grid)
    UNLIT = pickHex(c, "unlit", DEFAULTS.unlit)
    WHITE = pickHex(c, "text", DEFAULTS.text)
    GREY = pickHex(c, "muted", DEFAULTS.muted)
    BLUE = pickHex(c, "accent", DEFAULTS.accent)
    GREEN = pickHex(c, "ok", DEFAULTS.ok)
    YELLOW = pickHex(c, "warn", DEFAULTS.warn)
    AMBER = pickHex(c, "alarm", DEFAULTS.alarm)
    LOW = pickHex(c, "low", DEFAULTS.low)
    CORAL = pickHex(c, "warm", DEFAULTS.warm)
    WARM = pickHex(c, "moon", c && typeof c.warm === "string" ? CORAL : DEFAULTS.moon)
    WARN_RGB = hexRgb(YELLOW)
    APP_TINTS = {}
    if (c && c.apps && typeof c.apps === "object") {
        for (var k in c.apps) {
            var v = typeof c.apps[k] === "string" ? c.apps[k].trim() : ""
            if (/^#[0-9a-fA-F]{6}$/.test(v)) APP_TINTS[String(k).toLowerCase()] = v.toLowerCase()
        }
    }
    if (typeof INK !== "undefined") {
        INK.Y = YELLOW; INK.W = WHITE; INK.G = GREY; INK.B = BLUE; INK.M = WARM; INK.A = AMBER
    }
    if (typeof TINTS !== "undefined") {
        TINTS.w = WHITE; TINTS.k = BG; TINTS.b = BLUE; TINTS.r = LOW; TINTS.g = GREEN
    }
}
function appTint(app, fallback) {
    var a = String(app || "").toLowerCase()
    for (var k in APP_TINTS) if (a.indexOf(k) >= 0) return APP_TINTS[k]
    return fallback || WHITE
}
function clearTheme() { applyPalette(null); richTheme = null }
function loadThemeJson(source) {
    if (!source) { clearTheme(); return { ok: true, builtin: true } }
    if (source.length > THEME_MAX_BYTES) { clearTheme(); return { ok: false, error: "file too large" } }
    var data
    try { data = JSON.parse(source) } catch (e) { clearTheme(); return { ok: false, error: "invalid json" } }
    if (!data || typeof data !== "object" || Array.isArray(data)) { clearTheme(); return { ok: false, error: "invalid theme object" } }
    if (data.version !== undefined && Number(data.version) > 1) { clearTheme(); return { ok: false, error: "unsupported version " + data.version } }
    applyPalette(data.colors && typeof data.colors === "object" ? data.colors : null)
    richTheme = typeof TR !== "undefined" ? TR.parseConfig(data, {
        bg: BG, grid: GRID, unlit: UNLIT, text: WHITE, muted: GREY, accent: BLUE,
        ok: GREEN, warn: YELLOW, alarm: AMBER, low: LOW, warm: CORAL, moon: WARM
    }) : null
    return { ok: true, theme: data, rich: !!richTheme }
}
function ellipsis(ctx, text, maxW) {
    var s = String(text || "")
    if (ctx.measureText(s).width <= maxW) return s
    var dots = "\u2026"
    while (s.length > 1 && ctx.measureText(s + dots).width > maxW) s = s.slice(0, -1)
    return s.replace(/\s+$/, "") + dots
}
function wrapText(ctx, text, maxW, maxLines) {
    var raw = String(text || "").replace(/\s+/g, " ").trim()
    if (!raw) return []
    var words = raw.split(" "), out = [], line = ""
    for (var i = 0; i < words.length; i++) {
        var w = words[i], test = line ? line + " " + w : w
        if (ctx.measureText(test).width <= maxW) { line = test; continue }
        if (line) {
            out.push(line)
            if (maxLines && out.length >= maxLines) { out[maxLines - 1] = ellipsis(ctx, out[maxLines - 1] + " " + w, maxW); return out }
            line = ""
        }
        if (ctx.measureText(w).width <= maxW) { line = w; continue }
        while (w.length > 0) {
            var n = 1
            while (n < w.length && ctx.measureText(w.slice(0, n + 1)).width <= maxW) n++
            var chunk = w.slice(0, n); w = w.slice(n)
            if (w.length > 0) {
                out.push(chunk)
                if (maxLines && out.length >= maxLines) { out[maxLines - 1] = ellipsis(ctx, out[maxLines - 1] + w, maxW); return out }
            } else line = chunk
        }
    }
    if (line) out.push(line)
    if (maxLines && out.length > maxLines) { out = out.slice(0, maxLines); out[maxLines - 1] = ellipsis(ctx, out[maxLines - 1], maxW) }
    return out
}
function drawSign(ctx, app, x, y, scale, tint) {
    var rows = sign(app || "")
    if (!rows) return false
    for (var j = 0; j < rows.length; j++)
        for (var k = 0; k < rows[j].length; k++) {
            var ch = rows[j].charAt(k)
            if (ch === ".") continue
            ctx.fillStyle = ch === "w" ? WHITE : ch === "k" ? BG : tint
            ctx.fillRect(x + k * scale, y + j * scale, scale, scale)
        }
    return true
}
function cleanWho(kind, name, app) {
    var raw = String(name || "").trim(), hadPua = /[\uE000-\uE0FF]/.test(raw)
    var s = raw.replace(/[\uE000-\uE0FF]+/g, "").trim(), m = kind === "message" ? s.match(/^(.*?)\s*:\s+(.+)$/) : null
    var group = m ? m[1].trim() : "", who = m ? m[2].trim() : s
    if (m && !group && hadPua) group = tr("GROUP")
    if (!who) { who = group || (hadPua ? tr("GROUP") : ""); group = "" }
    if (!who) who = tr(kind === "message" ? "New message" : kind === "missed" ? "Missed call" : "Incoming call")
    if (app && !group && (kind !== "message" ? true : !sign(app) && who.toLowerCase().indexOf(String(app).toLowerCase()) < 0)) group = String(app)
    return { group: group, who: who }
}
function cleanBand(artist) { return String(artist || "").replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").trim() }
function cleanSong(song, artist) {
    var s = String(song || "").trim(), b = cleanBand(artist)
    var t = s.replace(/\([^)]*(official|lyric|video|audio|visuali|\bhd\b|\bhq\b|\b4k\b)[^)]*\)/ig, "").replace(/\s+/g, " ").trim()
    if (b && t.toLowerCase().indexOf(b.toLowerCase() + " - ") === 0) t = t.slice(b.length + 3)
    return t || s
}
function isEmojiPua(c) { return c >= 0xE000 && c < 0xE000 + EMOJI.length }
function mapEmojis(text) {
    var o = "", s = String(text || "").replace(/\s+/g, " ")
    s = s.replace(/<3+|[\u2661\u2665\u2763\u2764]|\uD83D[\uDC93\uDC95-\uDC9F\uDDA4]|\uD83E[\uDD0D\uDD0E\uDDE1\uDE75-\uDE77]/g, HEART)
    for (var i = 0; i < s.length; i++) {
        var a = s.charCodeAt(i), b = s.charCodeAt(i + 1), code = a
        if (isEmojiPua(a)) { o += s.charAt(i); continue }
        if (a >= 0xE000 && a <= 0xF8FF) continue
        if (a >= 0xD800 && a < 0xDC00 && b >= 0xDC00 && b < 0xE000) { code = (a - 0xD800) * 0x400 + b - 0xDC00 + 0x10000; i++ }
        var is = EMOJIS[code.toString(16).toUpperCase()]
        if (is) o += is
        else if ((code >= 0x1F000 && code < 0x1FB00) || (code >= 0x2600 && code < 0x27C0) || code === 0xFE0F || code === 0x200D) continue
        else o += code > 0xFFFF ? s.substr(i - 1, 2) : s.charAt(i)
    }
    return o
}
function emojiLookup(spec) {
    if (!spec) return null
    var s = String(spec).trim()
    if (!s) return null
    var c0 = s.charCodeAt(0)
    if (isEmojiPua(c0)) return EMOJI[c0 - 0xE000].rows
    if (/^[0-9a-fA-F]{4,6}$/.test(s)) {
        var mapped = EMOJIS[s.toUpperCase()]
        return mapped ? EMOJI[mapped.charCodeAt(0) - 0xE000].rows : null
    }
    var m = mapEmojis(s)
    if (m && isEmojiPua(m.charCodeAt(0))) return EMOJI[m.charCodeAt(0) - 0xE000].rows
    return null
}
function drawEmoji(ctx, spec, cx, cy, scale, centered, colorOverride, opts) {
    var rows = Array.isArray(spec) ? spec : emojiLookup(spec)
    if (!rows || !rows.length) return false
    var s = Math.max(1, Math.min(4, Number(scale) || 1))
    var h = rows.length, w = rows[0].length
    var flipX = !!(opts && opts.flipX), flipY = !!(opts && opts.flipY)
    var rot = opts && opts.rot ? (((Math.round(Number(opts.rot) / 90) % 4) + 4) % 4) : 0
    var outW = (rot === 1 || rot === 3) ? h : w
    var outH = (rot === 1 || rot === 3) ? w : h
    var ox = centered !== false ? Math.round(cx - (outW * s) / 2) : Math.round(cx)
    var oy = centered !== false ? Math.round(cy - (outH * s) / 2) : Math.round(cy)
    for (var j = 0; j < h; j++) {
        var row = rows[flipY ? h - 1 - j : j]
        var rw = row.length
        for (var k = 0; k < rw; k++) {
            var ch = row.charAt(flipX ? rw - 1 - k : k)
            if (ch === "." || ch === " ") continue
            var dk = k, dj = j
            if (rot === 1) { dk = h - 1 - j; dj = k }
            else if (rot === 2) { dk = rw - 1 - k; dj = h - 1 - j }
            else if (rot === 3) { dk = j; dj = rw - 1 - k }
            ctx.fillStyle = colorOverride || TINTS[ch] || WHITE
            ctx.fillRect(ox + dk * s, oy + dj * s, s, s)
        }
    }
    return true
}
function renderHelpers() {
    return {
        tr: tr, day: day, two: two, hour: hour, clock: clock, latin: latin, sky: sky,
        sign: sign, drawSign: drawSign, appTint: appTint, ellipsis: ellipsis, wrapText: wrapText,
        cleanBand: cleanBand, cleanSong: cleanSong,
        mapEmojis: mapEmojis, emojiLookup: emojiLookup, drawEmoji: drawEmoji, isEmojiPua: isEmojiPua
    }
}
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

// The page's own words in other languages, and the days from Sunday on. A new language: one more block
var WORDS = {
    cs: {
        "days": ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"],
        "NO SIM": "BEZ SIM", "NEW": "NOVÉ", "HIDDEN": "SKRYTÉ", "MUSIC": "HUDBA", "ALARM": "BUDÍK", "SNOOZE": "ODLOŽENO",
        "New message": "Nová zpráva", "New messages": "Nové zprávy", "Missed call": "Zmeškaný hovor", "Missed calls": "Zmeškané hovory", "Incoming call": "Příchozí hovor",
        "CLEAR?": "SMAZAT?", "CLEARED": "SMAZÁNO", "YES": "ANO", "NO": "NE", "HERE": "TADY", "GROUP": "SKUPINA", "HAPPY": "ŠŤASTNÝ", "NEW YEAR": "NOVÝ ROK",
        "NOW": "TEĎ", "# MIN AGO": "# MIN", "# H AGO": "# H", "# D AGO": "# D"
    }
}
var words = {}
// As chosen in the app: en, cs
function setLanguage(name) { words = WORDS[name] || {} }
function tr(text) { return words[text] || text }
function day(d) { return (words.days || DAYS)[d.getDay()].toUpperCase() + " " + d.getDate() }

function two(n) { return (n < 10 ? "0" : "") + n }
function plain(number) { return number.replace(/[\s()\/-]/g, "") }
// A number in place of a name: on two lines, the last seven digits below
function twoLines(number) { var n = plain(number); return n.length > 9 ? n.slice(0, -7) + " " + n.slice(-7) : n }
// The phone's own setting: 24 hours, or 12, then without AM and PM, there is no room for them
var twelve = false
function setTwelve(on) { twelve = on }
function hour(h) { return twelve ? String(h % 12 || 12) : two(h) }
function clock(d) { return hour(d.getHours()) + ":" + two(d.getMinutes()) }

// ---------- dot board: 30 x 40 cells, a 3 px dot every 4 px ----------
var BIG = {
    "0": [".####.","######","##..##","##..##","##..##","##..##","##..##","##..##","##..##","##..##","######",".####."],
    "1": ["..##..",".###..","####..","..##..","..##..","..##..","..##..","..##..","..##..","..##..","######","######"],
    "2": [".####.","######","##..##","....##","....##","...###","..###.",".###..","###...","##....","######","######"],
    "3": [".####.","######","##..##","....##","....##","..###.","..###.","....##","....##","##..##","######",".####."],
    "4": ["....##","...###","..####",".##.##","##..##","##..##","######","######","....##","....##","....##","....##"],
    "5": ["######","######","##....","##....","#####.","######","....##","....##","....##","##..##","######",".####."],
    "6": [".####.","######","##..##","##....","##....","#####.","######","##..##","##..##","##..##","######",".####."],
    "7": ["######","######","....##","....##","...##.","...##.","..##..","..##..","..##..",".##...",".##...",".##..."],
    "8": [".####.","######","##..##","##..##","##..##",".####.",".####.","##..##","##..##","##..##","######",".####."],
    "9": [".####.","######","##..##","##..##","##..##","######",".#####","....##","....##","##..##","######",".####."],
    "l": ["##","##","##","##","##","##","##","##","##","##","##","##"],
    "o": [".##.","####","#..#","#..#","#..#","#..#","#..#","#..#","#..#","#..#","####",".##."]
}
var SMALL = {
    "0": [".##.","#..#","#..#","#..#",".##."],
    "1": [".#.","##.",".#.",".#.","###"],
    "2": ["###.","...#",".##.","#...","####"],
    "3": ["###.","...#",".##.","...#","###."],
    "4": ["#..#","#..#","####","...#","...#"],
    "5": ["####","#...","###.","...#","###."],
    "6": [".##.","#...","###.","#..#",".##."],
    "7": ["####","...#","..#.",".#..",".#.."],
    "8": [".##.","#..#",".##.","#..#",".##."],
    "9": [".##.","#..#",".###","...#",".##."],
    "A": [".##.","#..#","####","#..#","#..#"],
    "D": ["###.","#..#","#..#","#..#","###."],
    "E": ["####","#...","###.","#...","####"],
    "F": ["####","#...","###.","#...","#..."],
    "H": ["#..#","#..#","####","#..#","#..#"],
    "I": ["###",".#.",".#.",".#.","###"],
    "L": ["#...","#...","#...","#...","####"],
    "M": ["#...#","##.##","#.#.#","#...#","#...#"],
    "N": ["#..#","##.#","#.##","#..#","#..#"],
    "O": [".##.","#..#","#..#","#..#",".##."],
    "R": ["###.","#..#","###.","#.#.","#..#"],
    "S": [".###","#...",".##.","...#","###."],
    "T": ["#####","..#..","..#..","..#..","..#.."],
    "U": ["#..#","#..#","#..#","#..#",".##."],
    "W": ["#...#","#...#","#.#.#","##.##","#...#"],
    ":": [".","#",".","#","."],
    "%": ["##..#","##.#.","..#..",".#.##","#..##"],
    " ": [".."]
}
// Lightning bolt, 14 x 26 dots
var BOLT = [
    ".....########.",
    ".....#######..",
    "....########..",
    "....########..",
    "....#######...",
    "...########...",
    "...#######....",
    "...#######....",
    "..########....",
    "..#######.....",
    "..############",
    ".############.",
    ".###########..",
    "############..",
    "###########...",
    "......####....",
    "......####....",
    ".....####.....",
    ".....###......",
    ".....###......",
    ".....##.......",
    "....##........",
    "....##........",
    "....#.........",
    "..............",
    ".............."
]

function dot(ctx, c, r) { ctx.fillRect(4 + c * 4, 1 + r * 4, 3, 3) }

function board(ctx) {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, 128, 160)
    if (GRID === BG) return
    ctx.fillStyle = GRID
    for (var r = 1; r < 39; r++)
        for (var c = 0; c < 30; c++)
            dot(ctx, c, r)
}

function glyph(set, ch) { return set[MARKS[ch] ? MARKS[ch].charAt(0) : ch] }

function wide(set, s) {
    var w = -1
    for (var i = 0; i < s.length; i++)
        w += glyph(set, s.charAt(i))[0].length + 1
    return w
}

function dots(ctx, set, s, c, r, color) {
    ctx.fillStyle = color
    for (var i = 0; i < s.length; i++) {
        var g = glyph(set, s.charAt(i)), mark = MARKS[s.charAt(i)]
        if (mark) markCells(mark, g[0].length).forEach(function(o) { dot(ctx, c + o[0], r + o[1]) })
        for (var j = 0; j < g.length; j++)
            for (var k = 0; k < g[j].length; k++)
                if (g[j].charAt(k) === "#")
                    dot(ctx, c + k, r + j)
        c += g[0].length + 1
    }
}

function dotsMid(ctx, set, s, r, color, mid) { dots(ctx, set, s, Math.round((mid || 15) - wide(set, s) / 2), r, color) }

// The time across the board; one digit for the hour stands in the middle too. down: rows lower than usual
function bigClock(ctx, h, m, colon, color, down) {
    var v = hour(h) + two(m), at = [0, 7, 17, 24], rows = [3, 4, 7, 8], x = v.length < 4 ? -3 : 0, top = 14 + (down || 0)
    if (x) v = " " + v
    for (var i = x ? 1 : 0; i < 4; i++) dots(ctx, BIG, v.charAt(i), at[i] + x, top, color)
    if (!colon) return
    ctx.fillStyle = color
    for (var r = 0; r < 4; r++) { dot(ctx, 14 + x, top + rows[r]); dot(ctx, 15 + x, top + rows[r]) }
}

// White mixed into a colour, k from 0 to 1
function glow(rgb, k) {
    return Qt.rgba((rgb[0] + (255 - rgb[0]) * k) / 255, (rgb[1] + (255 - rgb[1]) * k) / 255, (rgb[2] + (255 - rgb[2]) * k) / 255, 1)
}

// ---------- words and pictures of dots ----------
var MORE = {
    "B": ["###.","#..#","###.","#..#","###."],
    "C": [".###","#...","#...","#...",".###"],
    "G": [".###","#...","#.##","#..#",".###"],
    "J": ["..##","...#","...#","#..#",".##."],
    "K": ["#..#","#.#.","##..","#.#.","#..#"],
    "P": ["###.","#..#","###.","#...","#..."],
    "Q": [".##.","#..#","#..#","#.#.",".#.#"],
    "V": ["#...#","#...#","#...#",".#.#.","..#.."],
    "X": ["#...#",".#.#.","..#..",".#.#.","#...#"],
    "Y": ["#...#",".#.#.","..#..","..#..","..#.."],
    "Z": ["#####","...#.","..#..",".#...","#####"],
    "\u0110": [".###.",".#..#","###.#",".#..#",".###."],
    "+": ["...",".#.","###",".#.","..."],
    "-": ["...","...","###","...","..."],
    ".": [".",".",".",".","#"],
    "'": ["#","#",".",".","."],
    "?": ["###.","...#",".##.","....",".#.."],
    "!": ["#","#","#",".","#"],
    "\u2665": [".#.#.","#####","#####",".###.","..#.."],
    "&": [".#..","#.#.",".#..","#.##",".###"],
    "/": ["..#","..#",".#.","#..","#.."],
    "(": [".#","#.","#.","#.",".#"],
    ")": ["#.",".#",".#",".#","#."],
    ",": [".",".",".","#","#"],
    "\u00b0": [".#.","#.#",".#.","...","..."],
    "\u2191": ["..#..",".###.","#####",".....","....."],
    "\u2193": [".....",".....","#####",".###.","..#.."]
}
for (var m in MORE) SMALL[m] = MORE[m]
// In names: the clock's narrow N reads as an H there
var WIDE_N = ["#...#","##..#","#.#.#","#..##","#...#"]
// Letters with a mark: the letter, then the marked ones. The marks are two rows of dots above it, or one below
var MARKED = {
    "v": ["CČ", "DĎ", "EĚ", "GǦ", "NŇ", "RŘ", "SŠ", "TŤ", "ZŽ"],
    "'": ["AÁ", "CĆ", "EÉ", "IÍ", "LĹ", "NŃ", "OÓ", "RŔ", "SŚ", "UÚ", "YÝ", "ZŹ"],
    "`": ["AÀ", "EÈ", "IÌ", "OÒ", "UÙ"],
    "^": ["AÂ", "EÊ", "IÎ", "OÔ", "UÛ"],
    ":": ["AÄ", "EË", "IÏ", "OÖ", "UÜ", "YŸ"],
    "~": ["AÃ", "NÑ", "OÕ"],
    "\"": ["OŐ", "UŰ"],
    "o": ["AÅ", "UŮ"],
    "u": ["AĂ", "GĞ"],
    ".": ["Iİ", "ZŻ"],
    ",": ["AĄ", "CÇ", "EĘ", "SŞȘ", "TŢȚ"]
}
var MARKS = {}
for (var k in MARKED) MARKED[k].forEach(function(l) { for (var i = 1; i < l.length; i++) MARKS[l.charAt(i)] = l.charAt(0) + k })
// Cells of the mark over (or under) a letter so many cells wide
function markCells(mark, wd) {
    var x = Math.floor((wd - 4) / 2), m = Math.floor(wd / 2), odd = wd % 2
    switch (mark.charAt(1)) {
    case "v": return odd && mark.charAt(0) !== "Z" ? [[m - 1, -3], [m + 1, -3], [m, -2]] : [[x, -3], [x + 3, -3], [x + 1, -2], [x + 2, -2]]
    case "'": return [[m, -3], [m - 1, -2]]
    case "`": return [[m - 1, -3], [m, -2]]
    case "^": return odd ? [[m, -3], [m - 1, -2], [m + 1, -2]] : [[x + 1, -3], [x + 2, -3], [x, -2], [x + 3, -2]]
    case ":": return odd ? [[m - 1, -2], [m + 1, -2]] : [[x, -2], [x + 3, -2]]
    case "~": return [[m - 1, -3], [m + 1, -3], [m - 2, -2], [m, -2]]
    case "\"": return [[m - 1, -3], [m + 1, -3], [m - 2, -2], [m, -2]]
    case "o": return [[m - 1, -3], [m, -3], [m - 2, -2], [m + 1, -2], [m - 1, -1], [m, -1]]
    case "u": return [[x, -3], [x + 3, -3], [x + 1, -2], [x + 2, -2]]
    case ".": return [[m, -2]]
    }
    return [[m, 5], [m - 1, 6]]
}

// The lit cells of a word, [column, row], row 0 = top of the letters
function word(text) {
    var up = text.toUpperCase(), cells = [], c = 0
    for (var i = 0; i < up.length; i++) {
        var ch = up.charAt(i), mark = MARKS[ch], of = mark ? mark.charAt(0) : ch, g = of === "N" ? WIDE_N : SMALL[of], face = emoji(ch)
        if (face) {
            for (var y = 0; y < 9; y++) for (var x = 0; x < 9; x++) if (face.rows[y].charAt(x) !== ".") cells.push([c + x, y - 2, false, TINTS[face.rows[y].charAt(x)]])
            c += 10
        }
        if (!g) continue
        for (var j = 0; j < g.length; j++)
            for (var k = 0; k < g[j].length; k++)
                if (g[j].charAt(k) === "#") cells.push([c + k, j, ch === "\u2665"])
        if (mark) {
            var over = markCells(mark, g[0].length)
            for (var o = 0; o < over.length; o++) cells.push([c + over[o][0], over[o][1]])
        }
        c += g[0].length + 1
    }
    return { cells: cells, width: Math.max(0, c - 1) }
}

function picture(ctx, rows, c, r, color) {
    ctx.fillStyle = color
    for (var j = 0; j < rows.length; j++)
        for (var k = 0; k < rows[j].length; k++)
            if (rows[j].charAt(k) === "#") dot(ctx, c + k, r + j)
}
var HANDSET = ["..##........",".####.......","#####.......","#####.......",".###........",".###........",
               "..###.......","...###..##..","....#######.",".....#######","......#####.",".......###.."]
var CROSS = [".......#...#","........#.#.",".........#..","........#.#.",".......#...#"]
var WAVES = ["......###...",".........#..","..........#.","......##...#","........#..#","........#..#"]
var BUBBLE = [".############.","##############","##############","##..##..##..##","##..##..##..##","##############","##############",".############.","...####.......","...###........","...##.........","...#.........."]
var CELL = ["##################..","##################..","##..............##..","##..............####","##..............####",
            "##..............####","##..............####","##..............##..","##################..","##################.."]

// ---------- alarm ----------
var ALARM = [".##.......##.","###..###..###","##.##...##.##","..#...#...#..",".#....#....#.",".#....#....#.",".#....###..#.",".#.........#.","..#.......#..","...##...##...","..#..###..#.."]
var RINGS = ["..#...............#..",".#.................#.","#...................#","#...................#","#...................#",".#.................#.","..#...............#.."]
// In big dots, or in small ones where the word is too long for that
function heading(ctx, s, r) {
    if (wide(SMALL, s) <= 30) { dotsMid(ctx, SMALL, s, r, WHITE); return }
    var w = word(s)
    fineOn(ctx, w, Math.floor((64 - w.width) / 2), 5 + r * 4, WHITE)
}
// Clock on top, when it goes off in the middle, the day (or ALARM while it rings) below
function alarm(ctx, h, m, below, rings, t) {
    if (richTheme && TR.alarm(ctx, richTheme, renderHelpers(), h, m, below, rings, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    if (rings) picture(ctx, RINGS, 4, 3, WHITE)
    picture(ctx, ALARM, 8, 1, AMBER)
    bigClock(ctx, h, m, true, AMBER)
    if (tr(below) === "SNOOZE") picture(ctx, SNOOZE, 0, 30, WHITE)
    else heading(ctx, tr(below), 30)
}
// The whole width: a wide N, a narrow Z
var SNOOZE = [".###.#...#..##...##..####.####","#....##..#.#..#.#..#...#..#...",".##..#.#.#.#..#.#..#..#...###.","...#.#..##.#..#.#..#.#....#...","###..#...#..##...##..####.####"]

// ---------- music ----------
// Song names are long: here the letters are made of 2 px dots, half the size, about 12 to a line.
var PLAY = ["##...","####.","#####","####.","##..."]
var PAUSE = ["##..##","##..##","##..##","##..##","##..##"]
var NEXT = ["##...#","###..#","####.#","###..#","##...#"]
var SEEK = ["#..#..","##.##.","######","##.##.","#..#.."]
// Letters the dots do not have become the nearest that they have; what is left out has none
var NEAR = {
    "A": "ÀÁÂÃÄÅĀĂĄǍǞǠǺȀȂȦḀẠẢẤẦẨẪẬẮẰẲẴẶ",
    "B": "ḂḄḆ",
    "C": "ÇĈĊḈ",
    "D": "ĎḊḌḎḐḒ",
    "E": "ÈÉÊËĒĔĖĘĚȄȆȨḔḖḘḚḜẸẺẼẾỀỂỄỆ",
    "F": "Ḟ",
    "G": "ĜĞĠĢǦǴḠ",
    "H": "ĤȞḢḤḦḨḪĦ",
    "I": "ÌÍÎÏĨĪĬĮİǏȈȊḬḮỈỊ",
    "J": "Ĵ",
    "K": "ĶǨḰḲḴ",
    "L": "ĹĻĽḶḸḺḼŁ",
    "M": "ḾṀṂ",
    "N": "ÑŃŅŇǸṄṆṈṊ",
    "O": "ÒÓÔÕÖŌŎŐƠǑǪǬȌȎȪȬȮȰṌṎṐṒỌỎỐỒỔỖỘỚỜỞỠỢØ",
    "P": "ṔṖ",
    "R": "ŔŖŘȐȒṘṚṜṞ",
    "S": "ŚŜŞȘṠṢṤṦṨ",
    "T": "ŢŤȚṪṬṮṰŦ",
    "U": "ÙÚÛÜŨŪŬŮŰŲƯǓǕǗǙǛȔȖṲṴṶṸṺỤỦỨỪỬỮỰ",
    "V": "ṼṾ",
    "W": "ŴẀẂẄẆẈ",
    "X": "ẊẌ",
    "Y": "ÝŶŸȲẎỲỴỶỸ",
    "Z": "ŹŻẐẒẔ"
}
var LETTERS = {
    "А": "A", "Б": "B", "В": "V", "Г": "G", "Д": "D", "Ђ": "Đ", "Е": "E", "Ж": "Ž", "З": "Z", "И": "I", "Ј": "J", "К": "K", "Л": "L", "Љ": "LJ", "М": "M", "Н": "N", "Њ": "NJ",
    "О": "O", "П": "P", "Р": "R", "С": "S", "Т": "T", "Ћ": "Ć", "У": "U", "Ф": "F", "Х": "H", "Ц": "C", "Ч": "Č", "Џ": "DŽ", "Ш": "Š",
    "Ё": "E", "Й": "J", "Щ": "ŠČ", "Ы": "Y", "Э": "E", "Ю": "JU", "Я": "JA", "І": "I", "Ї": "JI", "Є": "JE", "Ґ": "G", "Ў": "U", "Ѓ": "Đ", "Ќ": "Ć", "Ѕ": "DZ",
    "Α": "A", "Ά": "A", "Β": "V", "Γ": "G", "Δ": "D", "Ε": "E", "Έ": "E", "Ζ": "Z", "Η": "I", "Ή": "I", "Θ": "TH", "Ι": "I", "Ί": "I", "Ϊ": "I", "Κ": "K", "Λ": "L", "Μ": "M", "Ν": "N", "Ξ": "X",
    "Ο": "O", "Ό": "O", "Π": "P", "Ρ": "R", "Σ": "S", "Τ": "T", "Υ": "Y", "Ύ": "Y", "Ϋ": "Y", "Φ": "F", "Χ": "CH", "Ψ": "PS", "Ω": "O", "Ώ": "O",
    "Æ": "AE", "Œ": "OE", "Þ": "TH", "Ð": "Đ", "ẞ": "SS", "Ə": "E", "Ŋ": "N",
    "[": "(", "]": ")", "’": "'", "‘": "'", "`": "'", "´": "'", "–": "-", "—": "-", "_": " ", "\u00a0": " "
}
for (var n in NEAR) for (var q = 0; q < NEAR[n].length; q++) if (!MARKS[NEAR[n].charAt(q)]) LETTERS[NEAR[n].charAt(q)] = n
// Hearts, typed or as an emoji, become a heart of dots. Other emojis and typed faces are left out
// whole, so that no lone 3, D or bracket stays behind.
function faces(text) {
    return text.replace(/<\/3+|[0-9#*]\uFE0F?\u20E3/g, " ")
        .replace(/<3+|[\u2661\u2665\u2763\u2764]|\uD83D[\uDC93\uDC95-\uDC9F\uDDA4]|\uD83E[\uDD0D\uDD0E\uDDE1\uDE75-\uDE77]/g, "\u2665")
        .replace(/[:;=]['\u2019]?-?[()]+/g, " ")
        .replace(/(^|\s)[:;=]['\u2019]?-?[DPO3SX*|\/\\]+(?=\s|$)/gi, " ")
}
function latin(text) {
    var up = faces(text).toUpperCase(), o = ""
    for (var i = 0; i < up.length; i++) o += LETTERS[up.charAt(i)] || up.charAt(i)
    return o
}
// The same text, or nothing when none of it can be shown
function readable(text) { return word(latin(text)).width ? text : "" }
// What video sites add around the names is left out, and the band when the song's name repeats it
function bandName(artist) { return latin(artist).replace(/ - TOPIC$/, "").replace(/VEVO$/, "").trim() }
function songName(song, band) {
    var s = latin(song), t = s.replace(/\([^)]*(OFFICIAL|LYRIC|VIDEO|AUDIO|VISUALI|\bHD\b|\bHQ\b|\b4K\b)[^)]*\)/g, "").replace(/\s+/g, " ").trim()
    if (band && t.indexOf(band + " - ") === 0) t = t.slice(band.length + 3)
    return t || s
}
// How many letters from the beginning fit, at least one. This runs in the phone's home screen, which stands still
// meanwhile: so never by measuring the whole of a long text again and again.
function fits(text, max) {
    var n = 1
    while (n < text.length && word(text.slice(0, n + 1)).width <= max) n++
    return n
}
var LONGEST = 700, NAME = 120                                                       // more than three pages can hold, and a name
function wrap(text, max) {
    var out = [], line = "", words = text.slice(0, LONGEST).split(/\s+/)
    for (var i = 0; i < words.length; i++) {
        var w = words[i]
        if (!word(w).width) continue
        if (line && word(line + " " + w).width <= max) { line += " " + w; continue }
        if (line) out.push(line)
        for (var n = fits(w, max); n < w.length; n = fits(w, max)) {
            out.push(w.slice(0, n))
            w = w.slice(n)
        }
        line = word(w).width ? w : ""
    }
    if (line) out.push(line)
    return out
}
// Five lines in all: the band gets one, or two when the song leaves room
function musicLines(song, artist) {
    var band = bandName(artist), a = wrap(songName(song, band), 62), b = wrap(band, 62)
    var low = Math.min(b.length, a.length > 3 ? 1 : 2)
    return { song: a, band: b.slice(0, low), room: 5 - low, rawSong: String(song || ""), rawArtist: String(artist || "") }
}
function fine(ctx, w, left, y) {
    var color = ctx.fillStyle
    for (var c = 0; c < w.cells.length; c++) {
        if (w.cells[c][2]) ctx.fillStyle = LOW      // a heart is red
        if (w.cells[c][3]) ctx.fillStyle = w.cells[c][3]
        ctx.fillRect((left + w.cells[c][0]) * 2, y + w.cells[c][1] * 2, 2, 2)
        if (w.cells[c][2] || w.cells[c][3]) ctx.fillStyle = color
    }
}
// The same on the dotted board: EDGE px of black around each letter, so that the board's dots do
// not touch it
var EDGE = 1
function fineOn(ctx, w, left, y, color) {
    ctx.fillStyle = BG
    if (EDGE) for (var c = 0; c < w.cells.length; c++) ctx.fillRect((left + w.cells[c][0]) * 2 - EDGE, y + w.cells[c][1] * 2 - EDGE, 2 + 2 * EDGE, 2 + 2 * EDGE)
    ctx.fillStyle = color
    fine(ctx, w, left, y)
}

// ---------- the clock ----------
// In a line on top, 14 px high: the mobile network on the left, Wi-Fi on the right. The number of
// a cell says from how much signal on it is lit, the rest stays dark. Cells are 2 px, as in the small
// letters; only Wi-Fi is in single pixels, its arcs run together in bigger ones.
var KINDS = { "LTE": ["1...111.111","1....1..1..","1....1..11.","1....1..1..","111..1..111"], "5G": ["111.111","1...1..","111.1.1","..1.1.1","111.111"],
              "3G": ["111.111","..1.1..",".11.1.1","..1.1.1","111.111"], "2G": ["111.111","..1.1..","111.1.1","1...1.1","111.111"] }
var FAN = ["......33333333......","...33333333333333...",".333333333333333333.","33333..........33333","333..............333",
           ".......222222.......",".....2222222222.....","....222222222222....","....222......222....","....................",
           ".........11.........","........1111........","........1111........",".........11........."]
var PLANE = ["....1....","....1....","..11111..","111111111","....1....","....1....","...111..."]
function cells(ctx, rows, left, y, size, much) {
    for (var edge = 1; edge >= 0; edge--)               // the background around all of it first
        for (var j = 0; j < rows.length; j++)
            for (var k = 0, n; k < rows[j].length; k += n) {
                var from = rows[j].charAt(k)
                n = 1
                while (rows[j].charAt(k + n) === from) n++          // the same beside it: in one piece
                if (from === ".") continue
                ctx.fillStyle = edge ? BG : Number(from) <= much ? WHITE : UNLIT
                ctx.fillRect(left + k * size - edge, y + j * size - edge, n * size + 2 * edge, size + 2 * edge)
            }
}
// Five, 3 px wide, each 3 px higher than the one before
function bars(ctx, left, bottom, much) {
    for (var edge = 1; edge >= 0; edge--)
        for (var i = 0; i < 5; i++) {
            ctx.fillStyle = edge ? BG : i < much ? WHITE : UNLIT
            ctx.fillRect(left + i * 5 - edge, bottom - 2 - i * 3 - edge, 3 + 2 * edge, 2 + i * 3 + 2 * edge)
        }
}
// n as Network.qml tells it: mobile = bars, none (no SIM), plane, or empty: not known yet
function signal(ctx, n) {
    if (n.mobile === "plane") cells(ctx, PLANE, 4, 5, 2, 1)
    if (n.mobile === "none") fineOn(ctx, word(tr("NO SIM")), 2, 9, WHITE)
    if (n.mobile === "bars") {
        bars(ctx, 4, 19, n.bars)
        if (KINDS[n.kind]) cells(ctx, KINDS[n.kind], 32, 9, 2, 1)
    }
    if (n.wifi > 0) cells(ctx, FAN, 104, 5, 1, n.wifi)
}
// Without n: no signs, and the rest in the middle
function face(ctx, time, level, colon, n, t) {
    if (richTheme && TR.face(ctx, richTheme, renderHelpers(), time, level, colon, n, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    if (n) signal(ctx, n)
    dotsMid(ctx, SMALL, day(time), n ? 9 : 5, WHITE)
    bigClock(ctx, time.getHours(), time.getMinutes(), colon, BLUE, n ? 3 : 0)
    if (level >= 0) dotsMid(ctx, SMALL, level + "%", n ? 32 : 30, level <= 15 ? LOW : WHITE)
}

function charge(ctx, time, level, t) {
    if (richTheme && TR.charge(ctx, richTheme, renderHelpers(), time, level, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    var full = level >= 100
    if (full) dots(ctx, BIG, "loo", 17, 8, WHITE)
    else if (level >= 0) dotsMid(ctx, BIG, String(level), 8, WHITE, 23.5)
    if (level >= 0) dotsMid(ctx, SMALL, "%", 22, WHITE, 23.5)
    dotsMid(ctx, SMALL, clock(time), 32, WHITE)
    var rows = BOLT.length, on = Math.round(level / 100 * rows)
    var head = (t % 1.8) / 1.8 * (on + 8) - 4
    for (var r = 0; r < rows; r++) {
        var up = rows - 1 - r
        ctx.fillStyle = up < on ? (full ? YELLOW : glow(WARN_RGB, 0.85 * Math.exp(-(up - head) * (up - head) / 5)))
                      : up === on && t % 1.2 < 0.6 ? YELLOW : UNLIT
        for (var c = 0; c < BOLT[r].length; c++)
            if (BOLT[r].charAt(c) === "#") dot(ctx, c + 1, r + 2)
    }
}

function battery(ctx, time, level, t) {
    if (richTheme && TR.battery(ctx, richTheme, renderHelpers(), time, level, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    dotsMid(ctx, SMALL, clock(time), 5, WHITE)
    picture(ctx, CELL, 5, 15, LOW)
    ctx.fillStyle = LOW
    for (var c = 0; c < Math.max(1, Math.round(level / 100 * 12)); c++)
        for (var r = 0; r < 4; r++) dot(ctx, 8 + c, 18 + r)
    var l = word(latin(level + "%")), left = Math.floor((30 - l.width) / 2)
    for (var i = 0; i < l.cells.length; i++) dot(ctx, l.cells[i][0] + left, 31 + l.cells[i][1])
}

function callBig(ctx, time, line, letters, blink, t) {
    if (richTheme && TR.callBig(ctx, richTheme, renderHelpers(), time, line, blink, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    dotsMid(ctx, SMALL, clock(time), 5, WHITE)
    picture(ctx, HANDSET, 9, 14, GREEN)
    if (blink) picture(ctx, WAVES, 9, 14, WHITE)
    ctx.fillStyle = WHITE
    var l = letters || word(latin(line)), left = Math.floor((30 - l.width) / 2)
    for (var i = 0; i < l.cells.length; i++) dot(ctx, l.cells[i][0] + left, 31 + l.cells[i][1])
}

// ---------- the music page ----------
// from: the first line shown of a song too long even so
var SPEAKER = ["..#", "###", "###", "###", "..#"]
// loud: the volume instead of the player signs, out of most; -1 or nothing: the signs for mode (track, seek, pause)
function music(ctx, time, lines, from, skip, loud, most, mode, playing, t) {
    if (richTheme && TR.music(ctx, richTheme, renderHelpers(), time, lines, from, skip, loud, most, mode, playing, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    dotsMid(ctx, SMALL, clock(time), 1, WHITE)
    var i, r
    if (loud >= 0 && most > 0) {
        picture(ctx, SPEAKER, 2, 8, WHITE)
        for (i = 0; i < 22; i++) {
            var lit = loud ? Math.max(1, Math.round(loud / most * 22)) : 0
            ctx.fillStyle = i < lit ? YELLOW : UNLIT
            for (r = 9; r < 12; r++) dot(ctx, 6 + i, r)
        }
    } else if (mode === "pause") {
        if (playing === false) picture(ctx, PLAY, 13, 8, skip ? YELLOW : GREEN)
        else picture(ctx, PAUSE, 12, 8, skip ? YELLOW : GREEN)
    } else {
        var fwd = mode === "seek" ? SEEK : NEXT, back = []
        for (r = 0; r < 5; r++) back.push(fwd[r].split("").reverse().join(""))
        picture(ctx, back, 6, 8, skip < 0 ? YELLOW : GREY)
        picture(ctx, fwd, 18, 8, skip > 0 ? YELLOW : GREY)
    }
    ctx.fillStyle = BG
    ctx.fillRect(0, 56, 128, 104)
    var show = lines.song.slice(from, from + lines.room), n = show.length + lines.band.length
    var y = 66 + Math.floor((90 - (n * 18 + (lines.band.length ? 4 : 0) - 8)) / 2)
    for (i = 0; i < n; i++) {
        var isBand = i >= show.length, w = word(isBand ? lines.band[i - show.length] : show[i])
        if (i === show.length) y += 4
        ctx.fillStyle = isBand ? BLUE : WHITE
        fine(ctx, w, Math.floor((64 - w.width) / 2), y)
        y += 18
    }
}

// ---------- weather ----------
var INK = { "Y": YELLOW, "W": WHITE, "G": GREY, "B": BLUE, "M": WARM, "A": AMBER }
function ink(ctx, rows, c, r) {
    for (var j = 0; j < rows.length; j++)
        for (var k = 0; k < rows[j].length; k++) {
            var i = rows[j].charAt(k)
            if (i === ".") continue
            ctx.fillStyle = INK[i]
            dot(ctx, c + k, r + j)
        }
}
var SUN = ["....YYYYY....","..YYYYYYYYY..","..YYYYYYYYY..",".YYYYYYYYYYY.",".YYYYYYYYYYY.",".YYYYYYYYYYY.","..YYYYYYYYY..","..YYYYYYYYY..","....YYYYY...."]
var RAYS = [[[14, 1], [14, 15], [6, 8], [22, 8], [8, 2], [20, 2], [8, 14], [20, 14]],
            [[14, 0], [14, 16], [5, 8], [23, 8], [7, 1], [21, 1], [7, 15], [21, 15]]]
var MOON = ["....MMMM...","..MMMM.....",".MMMM......",".MMM.......","MMMM.......","MMMM.......","MMMM.......","MMMMM.....M",".MMMMM..MMM",".MMMMMMMMM.","..MMMMMMM..","....MMMM..."]
var CLOUD = ["......WWWWW.......",".....WWWWWWW......","....WWWWWWWWWWW...","..WWWWWWWWWWWWWW..",".WWWWWWWWWWWWWWWW.","WWWWWWWWWWWWWWWWWW","WWWWWWWWWWWWWWWWWW",".WWWWWWWWWWWWWWWW."]
var GREYCLOUD = CLOUD.map(function(r) { return r.replace(/W/g, "G") })
var HALFSUN = ["....Y.....","Y...Y...Y.",".Y.....Y..","...YYY....","..YYYYY...",".YYYYYYY..",".YYYYYYY.."]
var HALFMOON = ["...MMM..",".MMM....",".MM.....","MMM.....","MMM.....","MMMM..M.",".MMMMM.."]
var FLASH = ["...YYY","..YYY.",".YYYYY","...YY.","..YY..",".YY..."]
// What the sky does, from the forecast's own number (WMO)
function sky(code) {
    if (code >= 95) return "storm"
    if (code >= 85 || (code >= 71 && code <= 77)) return "snow"
    if (code >= 51) return "rain"
    if (code >= 45) return "fog"
    return code >= 3 ? "cloud" : code === 2 ? "partly" : "clear"
}
// The picture has rows 1 to 16; step goes up four times a second
function skyPicture(ctx, code, day, step) {
    var k = sky(code), i, j
    if (k === "clear") {
        if (!day) { ink(ctx, MOON, 9, 3); return }
        ink(ctx, SUN, 8, 4)
        ctx.fillStyle = YELLOW
        var rays = RAYS[Math.floor(step / 3) % 2]
        for (i = 0; i < rays.length; i++) if (rays[i][1] > 0) dot(ctx, rays[i][0], rays[i][1])
        return
    }
    if (k === "partly") {
        if (day) ink(ctx, HALFSUN, 14, 2); else ink(ctx, HALFMOON, 16, 1)
        ink(ctx, CLOUD, 5, 7)
        return
    }
    if (k === "cloud") { ink(ctx, GREYCLOUD, 10, 2); ink(ctx, CLOUD, 4, 7); return }
    if (k === "fog") {
        ink(ctx, GREYCLOUD, 6, 1)
        ctx.fillStyle = GREY
        for (j = 0; j < 3; j++)
            for (i = 0; i < 16; i++) if ((i + j * 5 + Math.floor(step / 4)) % 8 < 6) dot(ctx, 7 + i, 11 + j * 2)
        return
    }
    ink(ctx, k === "snow" ? CLOUD : GREYCLOUD, 6, 1)
    if (k === "storm" && step % 12 !== 1 && step % 12 !== 3) ink(ctx, FLASH, 12, 10)
    ctx.fillStyle = k === "snow" ? WHITE : BLUE
    for (i = 0; i < 5; i++) {
        if (k === "storm" && i > 0 && i < 4) continue
        var fall = (Math.floor(step / (k === "snow" ? 3 : 1)) + i * 3) % 7, c = 7 + i * 4
        if (k === "snow") { dot(ctx, c + (fall % 2), 10 + fall); continue }
        for (j = 0; j < 2; j++) if (10 + fall + j < 17) dot(ctx, c, 10 + fall + j)
    }
}
var MINUS = ["....","....","....","....","....","####","####"], DEGREE = [".##.","#..#","#..#",".##."]
// Before the name of a town that was found by the phone's location
var PIN = [".###.","#####","##.##","#####",".###.",".###.","..#.."]
function weather(ctx, w, step, t) {
    if (richTheme && TR.weather(ctx, richTheme, renderHelpers(), w, step, t, WAKE_COUNT, WALL_T)) return
    board(ctx)
    skyPicture(ctx, w.code, w.day, step)
    var v = String(Math.abs(w.now)), wd = wide(BIG, v) + 5 + (w.now < 0 ? 5 : 0), x = Math.floor((30 - wd) / 2) + (w.now < 0 ? 0 : 1)
    if (w.now < 0) { picture(ctx, MINUS, x, 18, WHITE); x += 5 }
    dots(ctx, BIG, v, x, 18, WHITE)
    picture(ctx, DEGREE, x + wide(BIG, v) + 1, 18, WHITE)
    ctx.fillStyle = BG
    ctx.fillRect(0, 122, 128, 38)
    var name = latin(w.city), pin = w.here ? 7 : 0, lines = word(name).width <= 64 - pin ? [name] : wrap(name, 62 - pin)
    var city = word(lines[Math.floor(step / 8) % lines.length] || "")       // one too long: its lines in turn
    var from = Math.floor((64 - pin - city.width) / 2)
    ctx.fillStyle = CORAL
    for (var j = 0; pin && j < PIN.length; j++) for (var k = 0; k < 5; k++) if (PIN[j].charAt(k) === "#") ctx.fillRect((from + k) * 2, 128 + j * 2, 2, 2)
    ctx.fillStyle = BLUE
    fine(ctx, city, from + pin, 130)
    var hi = word("\u2191" + w.high + "\u00b0"), lo = word("\u2193" + w.low + "\u00b0"), left = Math.floor((64 - hi.width - 6 - lo.width) / 2)
    ctx.fillStyle = CORAL
    fine(ctx, hi, left, 146)
    ctx.fillStyle = GREY
    fine(ctx, lo, left + hi.width + 6, 146)
}

// ---------- how long the lights being tried out stay on ----------
function countdown(ctx, left, t) {
    if (richTheme && TR.countdown(ctx, richTheme, renderHelpers(), left, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    dotsMid(ctx, BIG, String(left), 9, WHITE)
    ctx.fillStyle = YELLOW
    for (var i = 0; i < Math.min(left, 10); i++) for (var r = 25; r < 27; r++) { dot(ctx, 1 + i * 3, r); dot(ctx, 2 + i * 3, r) }
    ctx.fillStyle = BG
    ctx.fillRect(0, 122, 128, 38)
    var w = word("LIGHTS")
    ctx.fillStyle = BLUE
    fine(ctx, w, Math.floor((64 - w.width) / 2), 134)
}

// ---------- news: messages, missed calls, a call from a long name ----------
// The name of a group; if there are no letters in it, its emojis, else the page would look as if the person wrote to you alone
function crowd(name) {
    for (var i = 0; i < name.length; i++) if ((SMALL[name.charAt(i)] || MARKS[name.charAt(i)]) && /[^\s!-\/:-@]/.test(name.charAt(i))) return name
    var s = said(name)
    return /[\uE000-\uE0FF]/.test(s) ? s : latin(tr("GROUP"))
}
// "Group: person" becomes two names, the group above in blue. Four lines in all.
function newsLines(kind, name, app) {
    var s = latin(String(name).slice(0, NAME)).trim(), m = kind === "message" ? s.match(/^(.*?)\s*:\s+(.+)$/) : null
    if (/^[+\d][\d\s()\/-]{8,}$/.test(s)) s = twoLines(s)
    var who = wrap(m ? m[2] : s, 62), group = m ? wrap(crowd(m[1]), 62) : []
    if (!who.length) { who = group; group = [] }
    if (!who.length) who = wrap(latin(tr(kind === "message" ? "New message" : kind === "missed" ? "Missed call" : "Incoming call")), 62)      // no letters for it
    // Which app calls; and which one wrote, when it has no sign and its name is not there already
    if (app && (kind !== "message" ? sign(app) : !m && !sign(app) && s.indexOf(latin(app)) < 0)) group = wrap(latin(app), 62)
    var most = Math.max(1, 4 - who.length)
    if (group.length > most) {
        var last = group[most - 1]
        while (word(last + "..").width > 62) last = last.slice(0, -1)
        group = group.slice(0, most)
        group[most - 1] = last + ".."
    }
    var raw = cleanWho(kind, name, app)
    return { group: group, who: who, room: 4 - group.length, rawGroup: raw.group, rawWho: raw.who, rawApp: String(app || "") }
}
// The apps people know by their sign, 26 x 26 cells of 2 px (made by tools/signs.py):
// c = the app's colour, w = white, k = black. Others get the plain bubble.
var SIGNS = {
    "whatsapp": ["...........ccccc..........","........ccccccccccc.......","......ccccccccccccccc.....",".....ccccccccccccccccc....","....ccccccccccccccccccc...","...cccccccccccccccccccc...","..cccccccccccccccccccccc..","..cccwwwwwccccccccccccccc.","..cccwwwwwccccccccccccccc.",".ccccwwwwwccccccccccccccc.",".cccccwwwwcccccccccccccccc",".cccccwwwwcccccccccccccccc",".cccccwwwwcccccccccccccccc",".ccccccwwwwccccccccccccccc",".ccccccwwwwwcccccccccccccc",".cccccccwwwwwccwwwwcccccc.",".ccccccccwwwwwwwwwwcccccc.","..ccccccccwwwwwwwwwcccccc.","..cccccccccwwwwwwwwccccc..","..cccccccccccwwwwwwccccc..",".cccccccccccccccccccccc...",".ccccccccccccccccccccc....",".cccccccccccccccccccc.....",".cccccccccccccccccc.......",".cccc.....ccccccc.........",".c........................"],
    "signal": ["..........cc...c..........","........cccc..ccccc.......",".........c......cc........","....ccc.............cc....","...ccc....cccccc....ccc...","...cc...cccccccccc...cc...",".......cccccccccccc...c...",".c....cccccccccccccc......",".cc..cccccccccccccccc...c.",".cc..cccccccccccccccc..cc.","cc..cccccccccccccccccc..cc","....cccccccccccccccccc..cc","....cccccccccccccccccc....","....cccccccccccccccccc....","cc..cccccccccccccccccc....","cc..cccccccccccccccccc..cc",".cc.ccccccccccccccccc..cc.",".c..ccccccccccccccccc..cc.","....cccccccccccccccc....c.","cc..ccccccccccccccc.......","cc..cccccccccccccc...cc...","cc..cccccccccccc....ccc...","cc.................ccc....","cc..cccccc......c.........","ccccccccccc..ccccc........",".cc.......c...cc.........."],
    "viber": [".....cccccccccccccccc.....","....cccccccccccccccccc....","...cccccccccccccccccccc...","..cccccccccccccccccccccc..",".ccccccccccccwwwwcccccccc.",".cccccccccccccccwwccccccc.",".cccccwwwwcccccccwccccccc.",".cccccwwwwcccwwwcwwcccccc.",".cccccwwwwcccccwccwcccccc.",".cccccwwwwccccccccccccccc.",".cccccwwwcccccccccccccccc.",".ccccccwwwccccccccccccccc.",".ccccccwwwwcccccccccccccc.",".cccccccwwwwccwwwcccccccc.",".ccccccccwwwwwwwwcccccccc.",".cccccccccwwwwwwwcccccccc.",".ccccccccccwwwwwwcccccccc.","..ccccccccccccwwwccccccc..","...cccccccccccccccccccc...","....cccccccccccccccccc....",".....cccccccccccccccc.....","........ccccc.............","........cccc..............","........ccc...............","........cc................","........c................."],
    "telegram": ["..........cccccc..........",".......cccccccccccc.......",".....cccccccccccccccc.....","....cccccccccccccccccc....","...cccccccccccccccccccc...","..cccccccccccccccccccccc..","..cccccccccccccccccwwccc..",".ccccccccccccccccwwwwcccc.",".cccccccccccccwwwwwwwcccc.",".cccccccccccwwwwccwwwcccc.","cccccccccwwwwwwccwwwwccccc","cccccccwwwwwwcccwwwwcccccc","cccccwwwwwwwcccwwwwwcccccc","ccccccwwwwccwcwwwwwwcccccc","cccccccccccwcwwwwwwwcccccc","ccccccccccwcwwwwwwwwcccccc",".cccccccccwcwwwwwwwcccccc.",".cccccccccwcwcwwwwwcccccc.",".cccccccccwwccccwwwcccccc.","..cccccccccccccccwwccccc..","..cccccccccccccccccccccc..","...cccccccccccccccccccc...","....cccccccccccccccccc....",".....cccccccccccccccc.....",".......cccccccccccc.......","..........cccccc.........."],
    "mail": ["..........................","..........................","..........................","..........................",".cccccccccccccccccccccccc.","cccccccccccccccccccccccccc","ckkcccccccccccccccccccckkc","cckkkcccccccccccccccckkkcc","ccckkkcccccccccccccckkkccc","ccccckkcccccccccccckkkcccc","cccccckkcccccccccckkcccccc","ccccccckkkcccccckkkccccccc","cccccccckkkcccckkkcccccccc","cccccccckckkcckkkkkccccccc","ccccccckccckkkkccckccccccc","cccccckccccckkccccckcccccc","ccccckcccccccccccccckccccc","cccckcccccccccccccccckcccc","ccckcccccccccccccccccckccc","cckcccccccccccccccccccckcc","cccccccccccccccccccccccccc",".cccccccccccccccccccccccc.","..........................","..........................","..........................",".........................."]
}
function sign(app) {
    var a = app.toLowerCase()
    for (var k in SIGNS) if (a.indexOf(k) >= 0) return SIGNS[k]
    return null
}
// from: the first line shown of a name too long even so
function news(ctx, kind, time, lines, from, many, tint, blink, app, t) {
    if (richTheme && TR.news(ctx, richTheme, renderHelpers(), kind, time, lines, from, many, tint, blink, app, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    dotsMid(ctx, SMALL, clock(time), 1, WHITE)
    var w = kind === "message" ? 14 : 12, x = Math.floor((30 - w - (many ? 2 + wide(BIG, many) : 0)) / 2)
    var show = lines.group.concat(lines.who.slice(from, from + lines.room)), gap = lines.group.length ? 2 : 0
    // The sign is in the middle with one line below it, and two rows of dots higher with each more
    var top = 8 + 2 * Math.max(0, 4 - show.length)
    var rows = kind === "message" ? sign(app || "") : null, col = appTint(app, tint)
    if (rows) {
        for (var j = 0; j < rows.length; j++)
            for (var k = 0; k < rows[j].length; k++) {
                var ch = rows[j].charAt(k)
                if (ch === ".") continue
                ctx.fillStyle = ch === "w" ? WHITE : ch === "k" ? BG : col
                ctx.fillRect(6 + x * 4 + k * 2, top * 4 - 4 + j * 2, 2, 2)
            }
    } else if (kind === "message") picture(ctx, BUBBLE, x, top, col)
    else {
        picture(ctx, HANDSET, x, top, kind === "call" ? GREEN : LOW)
        if (kind === "missed") picture(ctx, CROSS, x, top, WHITE)
        else if (blink) picture(ctx, WAVES, x, top, WHITE)
    }
    if (many) dots(ctx, BIG, many, x + w + 2, top, WHITE)
    var y = 91 + Math.floor((66 - (show.length * 18 + gap - 8)) / 2)
    for (var i = 0; i < show.length; i++) {
        if (i === lines.group.length) y += gap
        var l = word(show[i])
        fineOn(ctx, l, Math.floor((64 - l.width) / 2), y, i < lines.group.length ? BLUE : WHITE)
        y += 18
    }
}

// ---------- clearing a notice ----------
var BIN = ["....###....","...#...#...","###########","...........",".#########.",".##.#.#.##.",".##.#.#.##.",".##.#.#.##.",".##.#.#.##.",".##.#.#.##.",".#########."]
var TICK = ["...........##","..........###",".........###.","........###..","##.....###...","###...###....",".###.###.....","..#####......","...###.......","....#........"]
// The whole width in narrow letters
var CLEARED = [".##.#...###..#..##..###.##.","#...#...#...#.#.#.#.#...#.#","#...#...##..###.##..##..#.#","#...#...#...#.#.#.#.#...#.#",".##.###.###.#.#.#.#.###.##."]
// Whose: two lines at most, the group's name above in blue
// ---------- emojis in the text of a message ----------
// The most used ones, 9 x 9, each also for those that look much the same (their code points). In a text each is one
// character, from \uE000 on, the heart last. In names they are left out,
// but for a group that is called nothing else (crowd), and so is here what is not among them.
var EMOJI = [
    { of: "1F642 1F60A 1F603 1F604 1F600 1F601 1F607 1F917 1F60C 1F60B 263A", rows: ["..yyyyy..",".yyyyyyy.","yykyyykyy","yykyyykyy","yyyyyyyyy","ykyyyyyky","yykyyykyy",".yykkkyy.","..yyyyy.."] },
    { of: "1F602 1F923 1F606 1F605 1F639", rows: ["..yyyyy..",".yyyyyyy.","ykkyyykky","yyyyyyyyy","bykkkkkyb","bykwwwkyb","byykkkyyb",".yyyyyyy.","..yyyyy.."] },
    { of: "1F60D 1F970 1F929 1F63B", rows: ["..yyyyy..",".yyyyyyy.","rryryrryr","rrrryrrrr","yrryyyrry","yyyyyyyyy","ykyyyyyky",".ykkkkky.","..yyyyy.."] },
    { of: "1F618 1F617 1F619 1F61A", rows: ["..yyyyy..",".yyyyyyy.","yykyykkyy","yykyyyyyy","yyyyyyyyy","yyyykyyyy","yyyyykyrr",".yyykyrrr","..yyyy.r."] },
    { of: "1F62D 1F622 1F625 1F63F", rows: ["..yyyyy..",".yyyyyyy.","ykkyyykky","ybyyyyyby","ybyyyyyby","ybykkkyby","ybkyyykby",".byyyyyb.","..yyyyy.."] },
    { of: "1F609 1F61C", rows: ["..yyyyy..",".yyyyyyy.","yykyyyyyy","yykyykkky","yyyyyyyyy","ykyyyyyky","yykyyykyy",".yykkkyy.","..yyyyy.."] },
    { of: "1F44D", rows: ["....ss...","....ss...","...sss...","..ssssss.","sssssssss","ss.ssssss","ss.ssssss","ss.sssss.","...ssss.."] },
    { of: "1F525", rows: ["....o....","...oo....","...ooo...",".o.oooo..",".oooooooo","ooooyyooo","oooyyyyoo",".ooyyyyo.","..oyyyo.."] },
    { of: "1F64F", rows: ["...sss...","...sks...","..sskss..","..sskss..",".ssskss..",".ssskssss",".ssskssss","bbbskbbbb","bbb...bbb"] },
    { of: "1F389 1F38A 1F973", rows: ["r..b..g..","..r...r.b","...y.g...","..yyy..r.","..yoyy...",".yyyoyy.g",".yoyyy...","yyyoy....","yyy......"] },
    { of: "1F35F", rows: ["..y..y...",".yy.yy.y.",".yyoyyoy.",".yyoyyoy.","rryoyyorr","rrrrrrrrr","rrrwwwrrr",".rrrrrrr.",".rrrrrrr."] },
    { of: "1F355", rows: [".nnnnnnn.","nnnnnnnnn","yyyyyyyyy",".yrryyyy.",".yrryrry.","..yyyrry.","..yyyyy..","...yry...","....y...."] },
    { of: "1F354 1F96A", rows: ["..nnnnn..",".nnwnnwn.","nnnnnnnnn","ggggggggg","yyyyyyyyy","rrrrrrrrr","nnnnnnnnn",".nnnnnnn.","........."] },
    { of: "1F37A 1F37B", rows: [".wwwww...","wwwwwww..","wwwwwwwww","yyyyyyy.w","yoyoyoy.w","yoyoyoy.w","yoyoyoyww","yyyyyyy..","yyyyyyy.."] },
    { of: "2615 1F375", rows: ["..w..w...","...w..w..","..w..w...",".........","wwwwwwwww","wnnnnnw.w","wwwwwwwww","wwwwwww..",".wwwww..."] },
    { of: "1F377 1F378 1F379 1F942", rows: ["..w...w..","..w...w..","..rrrrr..","..rrrrr..","...rrr...","....w....","....w....","....w....","..wwwww.."] },
    { of: "1F382 1F370 1F9C1", rows: ["..o.o.o..","..w.w.w..",".........",".ppppppp.",".pwpwpwp.",".nnnnnnn.",".wwwwwww.",".nnnnnnn.","wwwwwwwww"] },
    { of: "26BD", rows: ["..wwwww..",".wdwwwdw.","wwwwwwwww","wwwkkkwww","dwwkkkwwd","wwwwkwwww","wwwwwwwww",".wwdwdww.","..wwwww.."] },
    { of: "1F3C0", rows: ["..oonoo..",".noonoon.","oonononoo","oonononoo","nnnnnnnnn","oonononoo","oonononoo",".noonoon.","..oonoo.."] },
    { of: "1F697 1F698 1F699 1F695 1F3CE", rows: ["..rrrrr..",".rbbrbbr.",".rbbrbbr.","rrrrrrrrr","yrrrrrrry","rrrrrrrrr","rrrrrrrrr",".dd...dd.",".dd...dd."] },
    { of: "1F3E0 1F3E1 1F3D8", rows: ["....r....","...rrr...","..rrrrr..",".rrrrrrr.","rrrrrrrrr",".wwwwwww.",".wbbwnnw.",".wbbwnnw.",".wwwwnnw."] },
    { of: "1F436 1F415 1F429", rows: ["nn.....nn","nnnnnnnnn","nnsssssnn","nnksssknn","n.sssss.n","..swwws..","..wkkkw..","..wwkww..","...rrr..."] },
    { of: "1F431 1F408", rows: ["o.......o","oo.....oo","ooooooooo","ooooooooo","ogkoookgo","ooookoooo","oowwpwwoo",".owwwwwo.","..ooooo.."] },
    { of: "1F3B5 1F3B6 1F3BC", rows: ["...bbbbbb","...bbbbbb","...b....b","...b....b","...b....b","...b....b",".bbb..bbb","bbbb.bbbb",".bb...bb."] },
    { of: "1F3AE 1F579", rows: [".........","..ddddd..",".ddddddd.","ddwdddrdd","dwwwdgdbd","ddwdddydd","ddddddddd","ddd...ddd",".d.....d."] },
    { of: "2600 1F31E 1F324", rows: ["....y....",".y.....y.","...yyy...","..yyyyy..","y.yyyyy.y","..yyyyy..","...yyy...",".y.....y.","....y...."] },
    { of: "1F319 1F31B 1F31C 1F31A", rows: ["...yyy...","..yyy....",".yyy.....",".yyy.....",".yyy.....",".yyyy...y","..yyyyyyy","...yyyyy.","....yy..."] },
    { of: "2B50 1F31F 2728", rows: ["....y....","....y....","...yyy...","yyyyyyyyy",".yyyyyyy.","..yyyyy..","..yyyyy..",".yyy.yyy.",".y.....y."] },
    { of: "2708 1F6EB 1F6EC", rows: ["....w....","....w....","...www...","...wbw...",".wwwwwww.","wwwwwwwww","....w....","...www...","..ww.ww.."] },
    { of: "1F680", rows: ["....r....","...rrr...","...www...","...wbw...","...www...","..rwwwr..",".rrwwwrr.","....o....","...oyo..."] },
    { of: "1F451", rows: [".........","y...y...y","yy.yyy.yy","yyyyyyyyy","yyyyyyyyy","yryybyyry","yyyyyyyyy",".........","yyyyyyyyy"] },
    { of: "1F480 2620", rows: ["..wwwww..",".wwwwwww.","wwwwwwwww","wkkwwwkkw","wkkwwwkkw","wwwwkwwww",".wwwwwww.","..wkwkw..","..wkwkw.."] },
    { of: "1F338 1F33A 1F337 1F490 1F33C", rows: ["...ppp...","...ppp...","ppppppppp","pppyyyppp",".ppyyypp.","pppyyyppp","ppppppppp","...ppp...","...ppp..."] },
    { of: "1F4B0 1F4B8 1F4B5 1F911", rows: ["...ggg...","....g....","...ggg...","..ggygg..",".gyyyyyg.","ggygygggg",".gyyyyyg.","ggggygygg",".gyyyyyg."] },
    { of: "", rows: [".........",".rrr.rrr.","rrrrrrrrr","rrrrrrrrr","rrrrrrrrr",".rrrrrrr.","..rrrrr..","...rrr...","....r...."] }
]
var TINTS = { "y": "#ffd02e", "k": "#000000", "w": WHITE, "b": BLUE, "r": LOW, "o": "#ff8a1f", "s": "#ffc83d", "g": GREEN, "p": "#ff8fb3", "n": "#b5713a", "d": "#a8a8a8" }
var EMOJIS = {}
for (var e = 0; e < EMOJI.length; e++) EMOJI[e].of.split(" ").forEach(function(code) { if (code) EMOJIS[code] = String.fromCharCode(0xE000 + e) })
var HEART = String.fromCharCode(0xE000 + EMOJI.length - 1)
function emoji(ch) { return EMOJI[ch.charCodeAt(0) - 0xE000] }
function said(text) {
    var o = "", s = String(text).slice(0, LONGEST).replace(/\s+/g, " ").replace(/[\uE000-\uF8FF]/g, "")
    s = s.replace(/<3+|[\u2661\u2665\u2763\u2764]|\uD83D[\uDC93\uDC95-\uDC9F\uDDA4]|\uD83E[\uDD0D\uDD0E\uDDE1\uDE75-\uDE77]/g, HEART)
    for (var i = 0; i < s.length; i++) {
        var a = s.charCodeAt(i), b = s.charCodeAt(i + 1), code = a
        if (a >= 0xD800 && a < 0xDC00 && b >= 0xDC00 && b < 0xE000) { code = (a - 0xD800) * 0x400 + b - 0xDC00 + 0x10000; i++ }
        var is = EMOJIS[code.toString(16).toUpperCase()]
        if (is) o += is
        else if (code >= 0x1F000 && code < 0x1FB00 || code >= 0x2600 && code < 0x27C0 || code === 0xFE0F || code === 0x200D) continue
        else o += code > 0xFFFF ? s.substr(i - 1, 2) : s.charAt(i)
    }
    return latin(o).trim()
}

// ---------- the text of a message, if chosen in the app ----------

function cut(line, most) {
    if (word(line).width <= most) return line
    var n = 0
    while (n < line.length && word(line.slice(0, n + 1) + "..").width <= most) n++
    return line.slice(0, n).trim() + ".."
}
// Whole; else the first name and the initial of the last one; else cut. Of a number the end says more
function person(s) {
    if (word(s).width <= 62) return s
    if (/^[+\d][\d\s()\/-]{5,}$/.test(s)) { s = plain(s); while (word(".." + s).width > 62) s = s.slice(1); return ".." + s }
    var w = s.split(/\s+/), brief = w[0] + " " + w[w.length - 1].charAt(0) + "."
    return w.length > 1 && word(brief).width <= 62 ? brief : cut(s, 62)
}
// There are letters for most of it: not a picture alone, nor another script
function legible(text) {
    var s = said(text).replace(/\s+/g, ""), n = 0
    for (var i = 0; i < s.length; i++) if (emoji(s.charAt(i)) || SMALL[s.charAt(i)] || MARKS[s.charAt(i)]) n++
    return n > 0 && n * 2 >= s.length
}
// Beside the sign a short name; or the group (the app, if it has no sign) and the name below, or just the time.
// The text on three pages at most. A short one is in the middle: in the board's own dots if it fits there on two lines
// without breaking a word, else in small letters if it is a single line
function textLines(name, body, app) {
    var s = latin(String(name).slice(0, NAME)).trim(), m = s.match(/^(.*?)\s*:\s+(.+)$/), group = m ? crowd(m[1]) : "", who = m ? m[2] : s
    if (!m && app && !sign(app) && s.indexOf(latin(app)) < 0) group = latin(app)
    if (!word(who).width) who = latin(tr("New message"))
    var list = typeof body === "string" ? [] : body || []                           // several, the oldest first
    var text = said(list.length ? list[list.length - 1] : body), faces = /[\uE000-\uE0FF]/.test(list.length > 1 ? said(list.join(" ")) : text)     // these are higher than letters
    var beside = !group && word(who).width <= 46, room = (beside ? 6 : 5) - (faces ? 1 : 0), most = room * 3
    var raw = cleanWho("message", name, app)
    var rawBody = String(list.length ? list[list.length - 1] : body || "").trim()
    var rawList = list.length > 1 ? list.slice() : null
    var row = list.length > 1 ? inRow(list, room) : null
    var themeLayout = (richTheme && TR.layoutMessages) ? TR.layoutMessages(richTheme, renderHelpers(), !!raw.group, rawList, rawBody) : null
    if (row && row.many) return { head: beside ? who : group ? cut(group, 46) : "", who: beside ? "" : person(who), room: room, lines: row.lines, first: row.first,
                                  at: themeLayout && themeLayout.at ? themeLayout.at : row.at, step: faces ? 19 : 17, big: null,
                                  parts: themeLayout ? themeLayout.parts : row.parts, themeLayout: themeLayout,
                                  rawGroup: raw.group, rawWho: raw.who, rawBody: rawBody, rawList: rawList, rawApp: String(app || "") }
    var all = wrap(text, 62)
    if (all.length > most) { all = all.slice(0, most); all[most - 1] = cut(all[most - 1] + " ....", 62).replace(/[ .]*$/, "..") }
    return { head: beside ? who : group ? cut(group, 46) : "", who: beside ? "" : person(who), room: room, lines: all, step: faces ? 19 : 17, big: bigLines(text, beside),
             at: themeLayout && themeLayout.at ? themeLayout.at : undefined,
             parts: themeLayout ? themeLayout.parts : Math.max(1, Math.ceil(all.length / room)), themeLayout: themeLayout,
             rawGroup: raw.group, rawWho: raw.who, rawBody: rawBody, rawList: rawList, rawApp: String(app || "") }
}
// Several messages of one person, one under the other as they came, each with a small blue sign where it begins. If they do not all fit, they go on over
// the next pages, as they came. at: on which page each begins
function inRow(list, room) {
    var rows = [], sum = 0, most = room * 3, i, r
    for (i = list.length - 1; i >= 0 && sum < most; i--) { rows.unshift(wrap(said(list[i]), 58)); sum += rows[0].length }
    function place(whole) {                                                         // whole: none that fits on one page is parted
        var o = { lines: [], first: [], at: [], many: 0 }
        rows.forEach(function(l) {
            var used = o.lines.length % room
            if (whole && used && l.length <= room && used + l.length > room) for (; used < room; used++) o.lines.push("")
            o.at.push(Math.floor(o.lines.length / room))
            if (l.length) { o.first.push(o.lines.length); o.many++ }
            o.lines = o.lines.concat(l)
        })
        o.parts = Math.max(1, Math.ceil(o.lines.length / room))
        return o
    }
    r = place(true)
    if (r.parts > 3) r = place(false)
    while (r.parts > 3) {                                                           // three pages at most, as for one: the oldest gives way
        var l = rows[0], stay = l.length - (r.lines.length - most)
        if (stay > 0) { rows[0] = l.slice(0, stay); rows[0][stay - 1] = cut(l[stay - 1] + " ....", 58).replace(/[ .]*$/, "..") } else rows.shift()
        r = place(false)
    }
    for (i = list.length - rows.length; i > 0; i--) r.at.unshift(0)
    return { lines: r.lines, first: r.first, at: r.at.map(function(n) { return Math.min(n, r.parts - 1) }), parts: r.parts, many: r.many > 1 }
}
// { lines, faces }: up to two lines of words, then up to three emojis; or up to six emojis alone
function bigLines(s, beside) {
    var m = s.match(/^([^\uE000-\uE0FF]*?)\s*([\uE000-\uE0FF\s]*)$/)
    if (!m) return null                                                             // one is between the words
    var l = wrap(m[1], 30), f = m[2].replace(/\s+/g, "")
    if (l.length > (f && !beside ? 1 : 2) || f.length > (l.length ? 3 : 6) || !(l.length + f.length)) return null
    return l.length === 0 || m[1].split(/\s+/).every(function(w) { return word(w).width <= 30 }) ? { lines: l, faces: f } : null
}
function bigText(ctx, b, beside) {
    var from = beside ? 12 : 16, n = b.lines.length, f = b.faces.length, i, j, k
    if (!n && f < 3) {                                                              // one or two alone: as big as they can be
        var size = f === 1 ? 8 : 6, x = 64 - Math.floor((f * 10 - 1) * size / 2), y = Math.floor((from * 4 + 144 - 9 * size) / 2)
        for (i = 0; i < f; i++) for (j = 0; j < 9; j++) for (k = 0; k < 9; k++) {
            var ch = emoji(b.faces.charAt(i)).rows[j].charAt(k)
            if (ch === ".") continue
            ctx.fillStyle = TINTS[ch]
            ctx.fillRect(x + (i * 10 + k) * size, y + j * size, size, size)
        }
        return
    }
    var rows = [], r = 0
    for (i = 0; i < n; i++, r += 9) rows.push([word(b.lines[i]), r])
    if (n && f) r -= n > 1 ? 3 : 2                                                  // from the last line of letters to the emojis
    for (i = 0; i < f; i += 3, r += 10) rows.push([word(b.faces.substr(i, 3)), r + 2])
    var high = f ? r - 1 : r - 4, top = Math.max(from, from + Math.floor((35 - from - high) / 2))
    for (i = 0; i < rows.length; i++) {
        var w = rows[i][0], left = Math.floor((30 - w.width) / 2)
        for (k = 0; k < w.cells.length; k++) { ctx.fillStyle = w.cells[k][3] || (w.cells[k][2] ? LOW : WHITE); dot(ctx, left + w.cells[k][0], top + rows[i][1] + w.cells[k][1]) }
    }
}
function ago(when, now) {
    if (!when) return ""
    var m = Math.floor((now - when) / 60000)
    return m < 1 ? tr("NOW") : tr(m < 60 ? "# MIN AGO" : m < 1440 ? "# H AGO" : "# D AGO").replace("#", m < 60 ? m : Math.floor(m / (m < 1440 ? 60 : 1440)))
}
function textPage(ctx, time, l, part, age, tint, app) {
    if (richTheme && TR.textPage(ctx, richTheme, renderHelpers(), time, l, part, age, tint, app, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    var rows = sign(app || ""), size = rows ? 1 : 2, col = appTint(app, tint)
    if (!rows) rows = BUBBLE
    for (var j = 0; j < rows.length; j++)
        for (var k = 0; k < rows[j].length; k++) {
            var ch = rows[j].charAt(k)
            if (ch === "." || ch === " ") continue
            ctx.fillStyle = ch === "w" ? WHITE : ch === "k" ? BG : col
            ctx.fillRect(3 + k * size, 5 + j * size, size, size)
        }
    fineOn(ctx, word(l.head || clock(time)), 17, 14, l.head ? BLUE : GREY)
    if (l.who) fineOn(ctx, word(l.who), 1, 39, BLUE)
    if (l.big) {
        bigText(ctx, l.big, !l.who)
    } else if (l.lines.length === 1) {
        var one = word(l.lines[0])
        fineOn(ctx, one, Math.floor((64 - one.width) / 2), l.who ? 95 : 87, WHITE)
    } else for (var i = 0; i < l.room && part * l.room + i < l.lines.length; i++) {
        var top = (l.who ? 63 : 46) + i * l.step
        if (l.first && l.first.indexOf(part * l.room + i) >= 0) { ctx.fillStyle = BLUE; ctx.fillRect(2, top + 4, 4, 6) }        // here a message begins
        fineOn(ctx, word(l.lines[part * l.room + i]), l.first ? 5 : 1, top, WHITE)
    }
    var old = word(age)                                                              // in the middle, or beside 1/2
    fineOn(ctx, old, l.parts > 1 ? 1 : Math.floor((64 - old.width) / 2), 148, GREY)
    if (l.parts > 1) { var n = word((part + 1) + "/" + l.parts); fineOn(ctx, n, 63 - n.width, 148, GREY) }
}

function clearLines(kind, name, app) {
    var l = newsLines(kind, name, app), group = l.group.slice(0, 1), who = l.who.slice(0, 2 - group.length)
    function cut(list, whole) {
        if (list.length === whole.length || !list.length) return list
        var last = list[list.length - 1]
        if (/\.\.$/.test(last)) return list
        while (word(last + "..").width > 62) last = last.slice(0, -1)
        return list.slice(0, -1).concat(last + "..")
    }
    return { group: cut(group, l.group), who: cut(who, l.who), rawGroup: l.rawGroup, rawWho: l.rawWho, rawApp: l.rawApp }
}
function clear(ctx, lines, done, rest, t) {
    if (richTheme && TR.clear(ctx, richTheme, renderHelpers(), lines, done, rest, t || 0, WAKE_COUNT, WALL_T, NIGHT_HINT, WEATHER_HINT)) return
    board(ctx)
    if (done) {
        picture(ctx, TICK, 9, 10, GREEN)
        if (tr("CLEARED") === "CLEARED") picture(ctx, CLEARED, 1, 25, WHITE); else heading(ctx, tr("CLEARED"), 25)
        return
    }
    heading(ctx, tr("CLEAR?"), 2)
    picture(ctx, BIN, 9, 9, LOW)
    var show = lines.group.concat(lines.who), y = show.length > 1 ? 90 : 98
    for (var i = 0; i < show.length; i++, y += 18) {
        var l = word(show[i])
        fineOn(ctx, l, Math.floor((64 - l.width) / 2), y, i < lines.group.length ? BLUE : WHITE)
    }
    var yes = word("- " + tr("YES")), no = word("+ " + tr("NO"))
    fineOn(ctx, yes, 3, 134, LOW)
    fineOn(ctx, no, 61 - no.width, 134, WHITE)
    if (rest !== undefined) {
        var lit = Math.ceil(rest * 30)
        for (var d = 0; d < 30; d++) {
            ctx.fillStyle = d < lit ? GREY : GRID
            ctx.fillRect(4 + d * 4, 153, 3, 3)
        }
    }
}

  global.LightsDraw = {
    setLanguage: setLanguage,
    setTwelve: setTwelve,
    setWake: setWake,
    setWallTime: setWallTime,
    setNight: setNight,
    setWeather: setWeather,
    themeFps: themeFps,
    themeSkits: themeSkits,
    clearTheme: clearTheme,
    loadThemeJson: loadThemeJson,
    tr: tr, latin: latin, word: word,
    face: face, charge: charge, battery: battery, callBig: callBig,
    news: news, newsLines: newsLines,
    textLines: textLines, textPage: textPage,
    clearLines: clearLines, clear: clear,
    musicLines: musicLines, music: music,
    weather: weather, alarm: alarm, countdown: countdown,
    get LOW() { return LOW; }
  };
})(window);

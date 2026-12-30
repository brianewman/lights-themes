// Auto-generated from qml/ThemeRender.js + qml/Draw.js by dev/sync-docs.js — do not edit directly.
(function(global) {
  var Qt = {
    rgba: function(r, g, b, a) {
      return "rgba(" + Math.round(r * 255) + "," + Math.round(g * 255) + "," + Math.round(b * 255) + "," + a + ")";
    }
  };
  var TR = (function() {
// Bounded, zero-code declarative JSON theme renderer for Callback Lights (Phase 2).
// Renders Clean, Terminal, Digital, C64, LCARS, and custom JSON themes strictly from data.
// Strictly ES5 / QtQuick 2.6 Canvas 2D compatible (128 x 160).

var MAX_GLYPHS = 128
var MAX_GLYPH_DIM = 12
var MAX_PICTURES = 24
var MAX_PIC_DIM = 24

var FRAME_STYLES = { dots: 1, plain: 1, crt: 1, border: 1, cbm: 1, lcars: 1 }
var HEADER_STYLES = { none: 1, minimal: 1, bar: 1, lcars: 1 }
var CLOCK_STYLES = { dots: 1, sans: 1, mono: 1, "7seg": 1, bitmap: 1 }
var TEXT_STYLES = { dots: 1, sans: 1, mono: 1, bitmap: 1 }
var ICON_STYLES = { dots: 1, vector: 1, ascii: 1, pixel: 1 }
var BAR_STYLES = { dots: 1, pill: 1, blocks: 1 }
var CHARGE_STYLES = { bolt: 1, ring: 1, bar: 1 }

function pickHex(obj, key, fallback) {
    var v = obj && typeof obj[key] === "string" ? obj[key].trim() : ""
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : fallback
}
function pickEnum(obj, key, map, fallback) {
    var v = obj && typeof obj[key] === "string" ? obj[key].trim().toLowerCase() : ""
    return map[v] ? v : fallback
}
function clamp(v, lo, hi, fallback) {
    var n = Number(v)
    return isNaN(n) ? fallback : Math.max(lo, Math.min(hi, n))
}

function parseBitmapFont(raw) {
    if (!raw || typeof raw !== "object" || !raw.glyphs || typeof raw.glyphs !== "object") return null
    var w = Math.floor(clamp(raw.width, 3, MAX_GLYPH_DIM, 6))
    var h = Math.floor(clamp(raw.height, 4, MAX_GLYPH_DIM, 7))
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
    return count > 0 ? { width: w, height: h, glyphs: glyphs } : null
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
        pics[String(k).toLowerCase()] = out
        count++
    }
    return pics
}

// Returns null if theme only overrides Phase 1 colors (pure Dots mode); else returns bounded Phase 2 config.
function parseConfig(data, pal) {
    if (!data || typeof data !== "object") return null
    var hasRich = !!(data.frame || data.typography || data.elements)
    if (!hasRich) return null

    var f = data.frame && typeof data.frame === "object" ? data.frame : {}
    var ty = data.typography && typeof data.typography === "object" ? data.typography : {}
    var el = data.elements && typeof data.elements === "object" ? data.elements : {}
    var col = data.colors && typeof data.colors === "object" ? data.colors : {}

    var frameStyle = pickEnum(f, "style", FRAME_STYLES, "plain")
    var clockStyle = pickEnum(ty, "clock", CLOCK_STYLES, "sans")
    var textStyle = pickEnum(ty, "text", TEXT_STYLES, "sans")
    var iconStyle = pickEnum(el, "icons", ICON_STYLES, "vector")
    var barStyle = pickEnum(el, "bar", BAR_STYLES, "pill")
    var chargeStyle = pickEnum(el, "charge", CHARGE_STYLES, "bar")

    if (frameStyle === "dots" && clockStyle === "dots" && textStyle === "dots" && iconStyle === "dots" && barStyle === "dots" && chargeStyle === "bolt") {
        return null
    }

    var bm = parseBitmapFont(ty.bitmapFont)
    if (clockStyle === "bitmap" && !bm) clockStyle = "mono"
    if (textStyle === "bitmap" && !bm) textStyle = "mono"

    var rail = []
    if (Array.isArray(col.rail)) {
        for (var i = 0; i < 4 && i < col.rail.length; i++) {
            var rv = typeof col.rail[i] === "string" ? col.rail[i].trim() : ""
            if (/^#[0-9a-fA-F]{6}$/.test(rv)) rail.push(rv.toLowerCase())
        }
    }
    if (rail.length < 3) rail = [pal.alarm, pal.accent, pal.warm]

    return {
        c: {
            bg: pal.bg,
            surface: pickHex(col, "surface", frameStyle === "crt" ? "#0a1f10" : "#141a21"),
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
            rail: rail
        },
        frame: {
            style: frameStyle,
            borderWidth: Math.floor(clamp(f.borderWidth, 0, 10, frameStyle === "cbm" ? 4 : frameStyle === "border" ? 6 : 0)),
            header: pickEnum(f, "header", HEADER_STYLES, frameStyle === "lcars" ? "lcars" : frameStyle === "crt" || frameStyle === "border" || frameStyle === "cbm" ? "bar" : "minimal"),
            cardRadius: Math.floor(clamp(f.cardRadius, 0, 16, frameStyle === "plain" ? 8 : frameStyle === "lcars" ? 10 : 0)),
            scanlines: clamp(f.scanlines, 0, 0.6, 0),
            dividers: !!f.dividers
        },
        typo: {
            clock: clockStyle,
            text: textStyle,
            uppercase: !!ty.uppercase,
            bm: bm
        },
        el: {
            icons: iconStyle,
            bar: barStyle,
            charge: chargeStyle,
            footer: typeof el.footer === "string" ? el.footer.slice(0, 16) : "",
            cursor: !!el.cursor,
            prompt: typeof el.prompt === "string" ? el.prompt.slice(0, 4) : "",
            headerTitle: typeof el.headerTitle === "string" ? el.headerTitle.slice(0, 16) : "",
            banner: typeof el.banner === "string" ? el.banner.slice(0, 18) : "**** CBM 8020 ****",
            blocksFree: typeof el.blocksFree === "string" ? el.blocksFree.slice(0, 18) : "664 BLOCKS FREE.",
            diskId: typeof el.diskId === "string" ? el.diskId.slice(0, 2) : "2A",
            musicTitle: typeof el.musicTitle === "string" ? el.musicTitle.slice(0, 12) : "SID PLAYER",
            musicFooter: typeof el.musicFooter === "string" ? el.musicFooter.slice(0, 12) : "SID 6581",
            pictures: parsePictures(el.pictures)
        }
    }
}

// ---------- Canvas geometry & text primitives ----------

function roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2))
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

function contentBox(T) {
    var st = T.frame.style
    if (st === "lcars") return { x: 26, y: 24, w: 98, h: 118, cx: 75 }
    if (st === "border") {
        var bw = T.frame.borderWidth || 6
        return { x: bw + 2, y: bw + 2, w: 128 - (bw + 2) * 2, h: 160 - (bw + 2) * 2, cx: 64 }
    }
    if (st === "crt") return { x: 6, y: 5, w: 116, h: 150, cx: 64 }
    return { x: 6, y: 4, w: 116, h: 152, cx: 64 }
}

function normStr(T, D, s) {
    var out = String(s || "")
    if (T.typo.uppercase || T.typo.text === "bitmap") out = D.latin(out)
    return out
}

function drawBitmapStr(ctx, bm, str, x, y, color, sx, sy, align) {
    sx = sx || 1; sy = sy || 1
    var pitch = (bm.width + 1) * sx
    var totalW = str.length > 0 ? str.length * pitch - sx : 0
    var ox = align === "center" ? Math.round(x - totalW / 2) : align === "right" ? Math.round(x - totalW) : Math.round(x)
    var oy = Math.round(y - (bm.height * sy) / 2)
    ctx.fillStyle = color
    for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        var g = bm.glyphs[ch] || bm.glyphs[ch.toUpperCase()] || bm.glyphs[" "]
        if (g) {
            for (var r = 0; r < g.length; r++) {
                var row = g[r]
                for (var c = 0; c < row.length; c++) {
                    if (row.charAt(c) !== "." && row.charAt(c) !== " ") {
                        ctx.fillRect(ox + i * pitch + c * sx, oy + r * sy, sx, sy)
                    }
                }
            }
        }
    }
}

function fontSpec(T, size, bold) {
    var fam = T.typo.text === "mono" ? "monospace" : "sans-serif"
    return (bold ? "bold " : "") + Math.round(size) + "px " + fam
}

function drawText(ctx, T, D, text, x, y, size, color, align, maxW, bold) {
    var s = normStr(T, D, text)
    align = align || "center"
    if (T.typo.text === "bitmap" && T.typo.bm) {
        var sc = size >= 18 ? 2 : 1
        var pitch = (T.typo.bm.width + 1) * sc
        if (maxW && s.length * pitch > maxW) {
            var fit = Math.max(1, Math.floor(maxW / pitch))
            s = s.length > fit && fit > 2 ? s.slice(0, fit - 2) + ".." : s.slice(0, fit)
        }
        drawBitmapStr(ctx, T.typo.bm, s, x, y, color, sc, sc, align)
        return
    }
    ctx.fillStyle = color
    ctx.font = fontSpec(T, size, bold)
    ctx.textAlign = align
    ctx.textBaseline = "middle"
    if (maxW) s = D.ellipsis(ctx, s, maxW)
    ctx.fillText(s, x, y)
}

function wrapStr(ctx, T, D, text, size, maxW, maxLines, bold) {
    var s = normStr(T, D, text).replace(/\s+/g, " ").trim()
    if (!s) return []
    if (T.typo.text === "bitmap" && T.typo.bm) {
        var sc = size >= 18 ? 2 : 1
        var cols = Math.max(4, Math.floor((maxW + sc) / ((T.typo.bm.width + 1) * sc)))
        var words = s.split(" "), out = [], line = ""
        for (var i = 0; i < words.length; i++) {
            var w = words[i], test = line ? line + " " + w : w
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
    ctx.font = fontSpec(T, size, bold)
    return D.wrapText(ctx, s, maxW, maxLines)
}

// ---------- 7-Segment beveled renderer (for Digital) ----------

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
function segString(ctx, str, cx, cy, dw, dh, dt, onCol, offCol, colonOn) {
    var gap = Math.max(3, Math.round(dw * 0.22)), colW = Math.max(5, Math.round(dt * 1.9))
    var total = 0, i
    for (i = 0; i < str.length; i++) total += (str.charAt(i) === ":" ? colW : dw) + (i > 0 ? gap : 0)
    var x = Math.round(cx - total / 2), y = Math.round(cy - dh / 2)
    for (i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        if (ch === ":") {
            ctx.fillStyle = colonOn ? onCol : offCol
            var s = Math.max(2.5, dt * 0.9)
            ctx.fillRect(x + (colW - s) / 2, y + dh * 0.28 - s / 2, s, s)
            ctx.fillRect(x + (colW - s) / 2, y + dh * 0.72 - s / 2, s, s)
            x += colW + gap
        } else {
            segDigit(ctx, ch, x, y, dw, dh, dt, onCol, offCol)
            x += dw + gap
        }
    }
}

function drawBigClock(ctx, T, D, hStr, mStr, colon, cx, cy, color) {
    var str = hStr + ":" + mStr
    if (T.typo.clock === "7seg") {
        var dw = T.frame.style === "lcars" ? 16 : 24
        var dh = T.frame.style === "lcars" ? 32 : 48
        var dt = T.frame.style === "lcars" ? 3.2 : 4.5
        segString(ctx, str, cx, cy, dw, dh, dt, color, T.c.unlit, colon)
        return
    }
    if (T.typo.clock === "bitmap" && T.typo.bm) {
        var sx = str.length <= 4 ? 3 : 2, sy = 4
        var disp = hStr + (colon ? ":" : " ") + mStr
        drawBitmapStr(ctx, T.typo.bm, disp, cx, cy, color, sx, sy, "center")
        return
    }
    // Clean style: crisp white sans-serif digits with blinking accent dot colon
    if (T.frame.style === "plain" && T.typo.clock === "sans") {
        ctx.font = "bold 40px sans-serif"
        ctx.textBaseline = "middle"
        ctx.fillStyle = T.c.text
        var dx = hStr.length === 1 ? -6 : 0
        ctx.textAlign = "right"; ctx.fillText(hStr, cx + dx - 6, cy)
        ctx.textAlign = "left";  ctx.fillText(mStr, cx + dx + 6, cy)
        ctx.fillStyle = colon ? T.c.accent : T.c.unlit
        ctx.beginPath(); ctx.arc(cx + dx, cy - 8, 2.5, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(cx + dx, cy + 7, 2.5, 0, Math.PI * 2); ctx.fill()
        return
    }
    // CRT style: bold monospace with subtle phosphor glow pass
    if (T.frame.style === "crt") {
        var ts = hStr + (colon ? ":" : " ") + mStr
        ctx.font = "bold 34px monospace"
        ctx.textAlign = "center"; ctx.textBaseline = "middle"
        ctx.globalAlpha = 0.24; ctx.fillStyle = T.c.accent; ctx.fillText(ts, cx + 1, cy + 1)
        ctx.globalAlpha = 1; ctx.fillStyle = T.c.text; ctx.fillText(ts, cx, cy)
        return
    }
    var fam = T.typo.clock === "mono" ? "monospace" : "sans-serif"
    var sz = T.frame.style === "lcars" ? 32 : (T.typo.clock === "mono" ? 34 : 38)
    ctx.fillStyle = color
    ctx.font = "bold " + sz + "px " + fam
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(hStr + (colon ? ":" : " ") + mStr, cx, cy)
}

function drawBoltIcon(ctx, cx, cy, s, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(cx + 1 * s, cy - 9 * s)
    ctx.lineTo(cx - 5 * s, cy + 1 * s)
    ctx.lineTo(cx - 0.5 * s, cy + 1 * s)
    ctx.lineTo(cx - 2 * s, cy + 9 * s)
    ctx.lineTo(cx + 5 * s, cy - 1 * s)
    ctx.lineTo(cx + 0.5 * s, cy - 1 * s)
    ctx.closePath(); ctx.fill()
}

function drawBatteryShell(ctx, T, level, y) {
    var low = level <= 15, col = low ? T.c.low : level >= 80 ? T.c.ok : T.c.accent
    var bx = 24, bw = 44, bh = 10, by = y - 5
    ctx.strokeStyle = low ? T.c.low : T.c.muted; ctx.lineWidth = 1.3
    roundRect(ctx, bx, by, bw, bh, 2.5); ctx.stroke()
    ctx.fillStyle = low ? T.c.low : T.c.muted
    roundRect(ctx, bx + bw + 1.5, by + 2.8, 2.5, bh - 5.6, 1); ctx.fill()
    var fw = Math.max(2, Math.round((bw - 4) * Math.min(100, level) / 100))
    ctx.fillStyle = col
    roundRect(ctx, bx + 2, by + 2, fw, bh - 4, 1.5); ctx.fill()
    ctx.fillStyle = low ? T.c.low : T.c.text
    ctx.font = "bold 12px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"
    ctx.fillText(level + "%", bx + bw + 9, y + 0.5)
}

function drawBigNumber(ctx, T, D, text, cx, cy, color) {
    if (T.typo.clock === "7seg") {
        var clean = String(text).replace(/[^0-9-]/g, "")
        var dw = clean.length >= 3 ? 19 : 23, dh = 40
        segString(ctx, clean, cx, cy, dw, dh, 3.6, color, T.c.unlit, true)
        return
    }
    if (T.typo.clock === "bitmap" && T.typo.bm) {
        drawBitmapStr(ctx, T.typo.bm, String(text), cx, cy, color, 3, 4, "center")
        return
    }
    var fam = T.typo.clock === "mono" ? "monospace" : "sans-serif"
    var sz = T.frame.style === "lcars" ? 34 : 38
    ctx.fillStyle = color
    ctx.font = "bold " + sz + "px " + fam
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(String(text), cx, cy)
}

// ---------- Frame & Chrome ----------

function drawFrame(ctx, T, D, alertMode, headerLeft, headerRight) {
    var st = T.frame.style, c = T.c
    ctx.fillStyle = c.bg
    ctx.fillRect(0, 0, 128, 160)

    if (st === "border") {
        var bw = T.frame.borderWidth || 6
        ctx.fillStyle = c.border
        ctx.fillRect(0, 0, 128, 160)
        ctx.fillStyle = c.bg
        ctx.fillRect(bw, bw, 128 - bw * 2, 160 - bw * 2)
    } else if (st === "crt") {
        ctx.strokeStyle = c.border
        ctx.lineWidth = 1
        ctx.strokeRect(2.5, 2.5, 123, 155)
        ctx.fillStyle = c.accent
        ctx.fillRect(2, 2, 5, 1); ctx.fillRect(2, 2, 1, 5)
        ctx.fillRect(121, 2, 5, 1); ctx.fillRect(125, 2, 1, 5)
        ctx.fillRect(2, 157, 5, 1); ctx.fillRect(2, 153, 1, 5)
        ctx.fillRect(121, 157, 5, 1); ctx.fillRect(125, 153, 1, 5)
    } else if (st === "lcars") {
        var r0 = alertMode ? c.low : c.rail[0]
        var r1 = alertMode ? c.low : c.rail[1]
        var r2 = alertMode ? c.warn : c.rail[2]
        // Top-left LCARS elbow sweeping into horizontal header bar
        ctx.fillStyle = r0
        roundRect(ctx, 2, 2, 34, 24, 11); ctx.fill()
        ctx.fillRect(24, 2, 102, 15)
        ctx.fillStyle = c.bg
        roundRect(ctx, 22, 17, 20, 14, 7); ctx.fill()
        // Left vertical segmented rail
        ctx.fillStyle = r1; ctx.fillRect(2, 29, 19, 34)
        ctx.fillStyle = r2; ctx.fillRect(2, 66, 19, 44)
        ctx.fillStyle = r0; ctx.fillRect(2, 113, 19, 24)
        // Bottom-left elbow sweeping into footer pill bar
        ctx.fillStyle = r1
        roundRect(ctx, 2, 136, 34, 22, 10); ctx.fill()
        ctx.fillRect(24, 146, 102, 12)
        ctx.fillStyle = c.bg
        roundRect(ctx, 22, 132, 20, 14, 6); ctx.fill()
        // Top-right rounded cap & header title pill cutout
        ctx.fillStyle = c.bg
        ctx.fillRect(46, 2, 68, 15)
        ctx.fillStyle = r2
        roundRect(ctx, 116, 2, 10, 15, 5); ctx.fill()
        drawText(ctx, T, D, headerLeft || T.el.headerTitle || "LCARS", 80, 9.5, 9, r0, "center", 66, true)
        if (T.el.footer) {
            ctx.fillStyle = c.bg
            ctx.fillRect(42, 146, 62, 12)
            drawText(ctx, T, D, T.el.footer, 73, 152, 8.5, r1, "center", 60, true)
        }
        return
    }

    // Header bar for border / crt
    if (T.frame.header === "bar") {
        var bx = st === "border" ? (T.frame.borderWidth || 6) + 2 : 3
        var by = st === "border" ? (T.frame.borderWidth || 6) + 2 : 3
        var bw2 = 128 - bx * 2
        var bh = st === "border" ? 13 : 18
        ctx.fillStyle = st === "border" ? c.surface : c.surface
        ctx.fillRect(bx, by, bw2, bh)
        if (st === "crt") {
            ctx.fillStyle = c.border
            ctx.fillRect(bx, by + bh, bw2, 1)
        }
        var hTextCol = st === "border" ? c.bg : (alertMode ? c.low : c.accent)
        var title = headerLeft || T.el.headerTitle || "LIGHTS"
        drawText(ctx, T, D, title, bx + 4, by + bh / 2, st === "border" ? 9 : 10, hTextCol, "left", headerRight ? bw2 - 42 : bw2 - 8, true)
        if (headerRight) {
            drawText(ctx, T, D, headerRight, bx + bw2 - 4, by + bh / 2, st === "border" ? 9 : 10, st === "border" ? c.bg : c.warm, "right", 40, true)
        }
    }
}

function finishFrame(ctx, T, D, blink) {
    if (T.el.footer && T.frame.style !== "lcars") {
        var box = contentBox(T)
        var y = box.y + box.h - 7
        drawText(ctx, T, D, T.el.footer, box.x + 2, y, 9, T.c.text, "left", box.w - 14, false)
        if (T.el.cursor && blink) {
            var cx = box.x + 2 + T.el.footer.length * (T.typo.bm ? T.typo.bm.width + 1 : 6) + 2
            ctx.fillStyle = T.c.text
            ctx.fillRect(cx, y - 4, 6, 7)
        }
    }
    if (T.frame.scanlines > 0) {
        ctx.fillStyle = "rgba(0,0,0," + T.frame.scanlines + ")"
        for (var y2 = 0; y2 < 160; y2 += 2) ctx.fillRect(0, y2, 128, 1)
    }
}

// ---------- Pixel sprite & bar primitives ----------

function drawPicture(ctx, T, rows, cx, cy, scale) {
    if (!rows || !rows.length) return false
    scale = scale || 2
    var h = rows.length, w = rows[0].length
    var ox = Math.round(cx - (w * scale) / 2), oy = Math.round(cy - (h * scale) / 2)
    var pal = { "#": T.c.text, "w": T.c.text, "a": T.c.accent, "y": T.c.warn, "g": T.c.ok, "r": T.c.low, "m": T.c.muted, "o": T.c.alarm, "b": T.c.bg }
    for (var j = 0; j < h; j++) {
        var row = rows[j]
        for (var k = 0; k < row.length; k++) {
            var ch = row.charAt(k)
            if (ch === "." || ch === " ") continue
            ctx.fillStyle = pal[ch] || T.c.text
            ctx.fillRect(ox + k * scale, oy + j * scale, scale, scale)
        }
    }
    return true
}

function drawBar(ctx, T, x, y, w, h, frac, color) {
    frac = Math.max(0, Math.min(1, frac))
    if (T.el.bar === "blocks") {
        var cells = Math.max(6, Math.min(16, Math.floor(w / 7)))
        var gap = 2, cw = Math.max(2, Math.floor((w - (cells - 1) * gap) / cells))
        var lit = frac > 0 ? Math.max(1, Math.round(frac * cells)) : 0
        for (var i = 0; i < cells; i++) {
            ctx.fillStyle = i < lit ? color : T.c.unlit
            ctx.fillRect(x + i * (cw + gap), y, cw, h)
        }
        return
    }
    var r = Math.min(T.frame.cardRadius, Math.floor(h / 2))
    roundRect(ctx, x, y, w, h, r)
    ctx.fillStyle = T.c.unlit
    ctx.fill()
    if (frac > 0) {
        roundRect(ctx, x, y, Math.max(r * 2 || 3, Math.round(w * frac)), h, r)
        ctx.fillStyle = color
        ctx.fill()
    }
}

function drawSignal(ctx, T, D, n, box) {
    if (!n) return
    var y = box.y + 8
    if (T.el.icons === "ascii") {
        var left = n.mobile === "plane" ? "FLT MODE" : n.mobile === "none" ? D.tr("NO SIM") : n.mobile === "bars" ? ((n.kind || "NET") + " " + n.bars + "/5") : "READY"
        var right = n.wifi > 0 ? ("WF:" + n.wifi) : ""
        if (T.frame.header === "bar") return // already shown in header bar
        drawText(ctx, T, D, left, box.x + 2, y, 9, T.c.muted, "left", box.w * 0.6, true)
        if (right) drawText(ctx, T, D, right, box.x + box.w - 2, y, 9, T.c.accent, "right", box.w * 0.35, true)
        return
    }
    // Vector / pixel signal bars & Wi-Fi arcs
    if (n.mobile === "plane") {
        drawText(ctx, T, D, "PLANE", box.x + 2, y, 9, T.c.text, "left", 44, true)
    } else if (n.mobile === "none") {
        drawText(ctx, T, D, D.tr("NO SIM"), box.x + 2, y, 9, T.c.muted, "left", 48, true)
    } else if (n.mobile === "bars") {
        for (var i = 0; i < 5; i++) {
            var bh = 3 + i * 2
            ctx.fillStyle = i < n.bars ? T.c.text : T.c.unlit
            ctx.fillRect(box.x + 2 + i * 4.5, y + 5 - bh, 3, bh)
        }
        if (n.kind) drawText(ctx, T, D, n.kind, box.x + 27, y + 1, 8.5, T.c.muted, "left", 28, true)
    }
    if (n.wifi > 0) {
        var wx = box.x + box.w - 9, wy = y + 4
        ctx.fillStyle = n.wifi >= 1 ? T.c.text : T.c.unlit
        ctx.beginPath(); ctx.arc(wx, wy, 1.5, 0, Math.PI * 2); ctx.fill()
        ctx.lineCap = "round"; ctx.lineWidth = 1.4
        for (var a = 1; a <= 2; a++) {
            ctx.strokeStyle = n.wifi >= a + 1 ? T.c.text : T.c.unlit
            ctx.beginPath(); ctx.arc(wx, wy, a * 3.4 + 1, Math.PI * 1.22, Math.PI * 1.78); ctx.stroke()
        }
    }
}

function drawSky(ctx, T, D, code, day, step, cx, cy) {
    var k = D.sky(code)
    if (T.el.icons === "pixel" && T.el.pictures[k]) {
        drawPicture(ctx, T, T.el.pictures[k], cx, cy, 2)
        return
    }
    if (T.el.icons === "ascii") {
        var tag = k === "clear" ? (day ? "[SUN]" : "[MOON]") : "[" + k.toUpperCase() + "]"
        var col = k === "clear" ? (day ? T.c.warn : T.c.moon) : k === "storm" ? T.c.warn : k === "rain" ? T.c.accent : T.c.text
        drawText(ctx, T, D, tag, cx, cy, 12, col, "center", 90, true)
        return
    }
    // Smooth vector weather icon
    if (k === "clear") {
        if (day) {
            ctx.fillStyle = T.c.warn
            ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill()
            ctx.strokeStyle = T.c.warn; ctx.lineWidth = 2; ctx.lineCap = "round"
            var rot = (step % 8) * Math.PI / 16
            for (var i = 0; i < 8; i++) {
                var ang = rot + i * Math.PI / 4
                ctx.beginPath()
                ctx.moveTo(cx + Math.cos(ang) * 12, cy + Math.sin(ang) * 12)
                ctx.lineTo(cx + Math.cos(ang) * 15, cy + Math.sin(ang) * 15)
                ctx.stroke()
            }
        } else {
            ctx.fillStyle = T.c.moon
            ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = T.c.bg
            ctx.beginPath(); ctx.arc(cx + 5, cy - 3, 8, 0, Math.PI * 2); ctx.fill()
        }
        return
    }
    // Cloud base for partly, cloud, fog, rain, snow, storm
    if (k === "partly" && day) {
        ctx.fillStyle = T.c.warn
        ctx.beginPath(); ctx.arc(cx + 9, cy - 6, 7, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = (k === "storm" || k === "rain" || k === "fog") ? T.c.muted : T.c.text
    ctx.beginPath()
    ctx.arc(cx - 8, cy, 7, 0, Math.PI * 2)
    ctx.arc(cx, cy - 4, 9, 0, Math.PI * 2)
    ctx.arc(cx + 9, cy, 7, 0, Math.PI * 2)
    ctx.fillRect(cx - 8, cy, 17, 7)
    ctx.fill()
    if (k === "rain" || k === "storm") {
        ctx.fillStyle = T.c.accent
        for (var r = 0; r < 3; r++) {
            var dy = ((step + r * 2) % 6) * 1.6
            ctx.fillRect(cx - 9 + r * 8, cy + 9 + dy, 2, 4)
        }
        if (k === "storm" && step % 6 < 4) {
            ctx.fillStyle = T.c.warn
            ctx.beginPath(); ctx.moveTo(cx + 1, cy + 7); ctx.lineTo(cx - 3, cy + 14); ctx.lineTo(cx + 1, cy + 14); ctx.lineTo(cx - 1, cy + 20); ctx.lineTo(cx + 5, cy + 12); ctx.lineTo(cx + 1, cy + 12); ctx.closePath(); ctx.fill()
        }
    } else if (k === "snow") {
        ctx.fillStyle = T.c.text
        for (var sn = 0; sn < 4; sn++) {
            var sdy = ((Math.floor(step / 2) + sn * 2) % 6) * 1.8
            ctx.fillRect(cx - 11 + sn * 7, cy + 9 + sdy, 2.5, 2.5)
        }
    } else if (k === "fog") {
        ctx.fillStyle = T.c.muted
        ctx.fillRect(cx - 14, cy + 11, 28, 2)
        ctx.fillRect(cx - 10, cy + 15, 20, 2)
    }
}

// ---------- Authentic CBM / Commodore 8-bit disk-directory renderer (100% JSON data driven) ----------

function cbmStr(D, text) { return D.latin(String(text || "")).replace(/\s+/g, " ").trim() }
function cbmPadR(s, n) { while (s.length < n) s += " "; return s.slice(0, n) }
function cbmClip(s, n) { return s.length <= n ? s : s.slice(0, Math.max(1, n - 1)) + "." }
function cbmWrap(s, cols, maxLines) {
    var words = s.split(" "), out = [], line = ""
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
function cbmPet(ctx, T, str, x, y, color, sx, sy) {
    sx = sx || 1; sy = sy || 1
    var bm = T.typo.bm
    if (!bm) {
        ctx.fillStyle = color; ctx.font = "bold " + (7 * sy) + "px monospace"
        ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(str, x, y)
        return
    }
    var step = (bm.width + 1) * sx
    ctx.fillStyle = color
    for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i)
        var g = bm.glyphs[ch] || bm.glyphs[ch.toUpperCase()] || bm.glyphs[" "]
        if (g) {
            for (var r = 0; r < g.length; r++) {
                var row = g[r]
                for (var c = 0; c < row.length; c++) {
                    if (row.charAt(c) !== "." && row.charAt(c) !== " ") ctx.fillRect(x + i * step + c * sx, y + r * sy, sx, sy)
                }
            }
        }
    }
}
function cbmMid(ctx, T, str, y, color, sx, sy) {
    sx = sx || 1
    var pitch = T.typo.bm ? (T.typo.bm.width + 1) : 7
    var w = str.length > 0 ? str.length * pitch * sx - sx : 0
    cbmPet(ctx, T, str, Math.round((128 - w) / 2), y, color, sx, sy)
}
function cbmScreen(ctx, T, borderCol) {
    var bw = T.frame.borderWidth || 4
    ctx.fillStyle = borderCol || T.c.border
    ctx.fillRect(0, 0, 128, 160)
    ctx.fillStyle = T.c.bg
    ctx.fillRect(bw, bw, 128 - bw * 2, 160 - bw * 2)
}
function cbmDirHeader(ctx, T, D, title, rightCode, barCol) {
    var col = barCol || T.c.text
    var t = cbmClip(cbmStr(D, title), 10)
    var code = cbmStr(D, rightCode || T.el.diskId || "2A").slice(0, 2)
    cbmPet(ctx, T, "0", 7, 8, col, 1, 1)
    ctx.fillStyle = col
    ctx.fillRect(15, 7, 106, 9)
    cbmPet(ctx, T, "\"" + cbmPadR(t, 10) + "\"" + cbmPadR(code, 2), 16, 8, T.c.bg, 1, 1)
}
function cbmDirRow(ctx, T, D, blocks, name, ext, y, nameCol, extCol) {
    cbmPet(ctx, T, cbmPadR(String(blocks), 3), 7, y, T.c.text, 1, 1)
    cbmPet(ctx, T, "\"" + cbmClip(cbmStr(D, name), 8) + "\"", 28, y, nameCol || T.c.muted, 1, 1)
    cbmPet(ctx, T, cbmStr(D, ext || "PRG").slice(0, 3), 100, y, extCol || T.c.text, 1, 1)
}
function cbmReady(ctx, T, y, on, color) {
    var col = color || T.c.text
    cbmPet(ctx, T, T.el.footer || "READY.", 7, y, col, 1, 1)
    if (T.el.cursor && on) { ctx.fillStyle = col; ctx.fillRect(7, y + 10, 6, 7) }
}
function cbmBar(ctx, T, x, y, cells, lit, onCol) {
    for (var i = 0; i < cells; i++) {
        ctx.fillStyle = i < lit ? (onCol || T.c.warn) : T.c.unlit
        ctx.fillRect(x + i * 9, y, 7, 8)
    }
}
function cbmSky(ctx, T, D, code, day, step) {
    var k = D.sky(code), anim = (step || 0) % 4
    if (k === "clear") {
        if (day) {
            ctx.fillStyle = T.c.warn
            ctx.fillRect(56, 26, 16, 14); ctx.fillRect(59, 23, 10, 20)
            var d = anim < 2 ? 12 : 14
            ctx.fillRect(63, 32 - d, 2, 4); ctx.fillRect(63, 32 + d - 4, 2, 4)
            ctx.fillRect(64 - d - 2, 32, 4, 2); ctx.fillRect(64 + d - 2, 32, 4, 2)
        } else {
            ctx.fillStyle = T.c.moon; ctx.fillRect(56, 23, 14, 18)
            ctx.fillStyle = T.c.bg; ctx.fillRect(63, 21, 12, 14)
        }
        return
    }
    if (k === "partly" && day) { ctx.fillStyle = T.c.warn; ctx.fillRect(72, 22, 12, 10) }
    ctx.fillStyle = k === "snow" || k === "partly" ? T.c.accent : T.c.muted
    ctx.fillRect(46, 30, 36, 10); ctx.fillRect(52, 24, 22, 8)
    if (k === "fog") {
        ctx.fillStyle = T.c.warm
        for (var f = 0; f < 2; f++) ctx.fillRect(44 + ((anim + f) % 2) * 4, 43 + f * 4, 36, 2)
    } else if (k === "rain" || k === "snow" || k === "storm") {
        ctx.fillStyle = k === "snow" ? T.c.accent : T.c.warm
        for (var i = 0; i < 4; i++) {
            var dy = ((step || 0) + i * 2) % 6
            ctx.fillRect(48 + i * 10, 42 + dy, 2, k === "snow" ? 2 : 4)
        }
        if (k === "storm" && (step || 0) % 6 < 4) {
            ctx.fillStyle = T.c.warn
            ctx.fillRect(61, 40, 5, 4); ctx.fillRect(59, 44, 5, 4)
        }
    }
}

function cbmFace(ctx, T, D, time, level, colon, n) {
    cbmScreen(ctx, T)
    cbmDirHeader(ctx, T, D, D.day(time), T.el.diskId, T.c.text)
    if (n) {
        if (n.mobile === "plane") cbmPet(ctx, T, "FLIGHT MODE", 7, 22, T.c.warm, 1, 1)
        else if (n.mobile === "none") cbmPet(ctx, T, cbmStr(D, D.tr("NO SIM")), 7, 22, T.c.low, 1, 1)
        else if (n.mobile === "bars") {
            cbmPet(ctx, T, cbmStr(D, n.kind || "NET").slice(0, 3), 7, 22, T.c.warm, 1, 1)
            for (var b = 0; b < 5; b++) {
                ctx.fillStyle = b < n.bars ? T.c.warm : T.c.unlit
                var bh = 3 + b; ctx.fillRect(31 + b * 4, 29 - bh, 3, bh)
            }
        }
        if (n.wifi > 0) {
            cbmPet(ctx, T, "WF", 85, 22, T.c.warm, 1, 1)
            for (var w = 0; w < 3; w++) {
                ctx.fillStyle = w < n.wifi ? T.c.warm : T.c.unlit
                ctx.fillRect(102 + w * 6, 23, 4, 6)
            }
        }
    } else {
        cbmMid(ctx, T, T.el.banner.slice(0, 16), 22, T.c.text, 1, 1)
    }
    cbmMid(ctx, T, D.hour(time.getHours()) + (colon ? ":" : " ") + D.two(time.getMinutes()), n ? 46 : 42, T.c.accent, 3, 4)
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 88, 114, 1)
    if (level >= 0) {
        var low = level <= 15
        cbmDirRow(ctx, T, D, level, "BATTERY", low ? "LOW" : "PRG", 96, low ? T.c.low : T.c.muted, low ? T.c.low : T.c.warm)
        cbmBar(ctx, T, 10, 108, 12, Math.round(level / 100 * 12), low ? T.c.low : T.c.ok)
    }
    cbmPet(ctx, T, T.el.blocksFree, 7, 122, T.c.text, 1, 1)
    cbmReady(ctx, T, 134, colon, T.c.text)
}

function cbmCharge(ctx, T, D, time, level, t) {
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level)), full = pct >= 100
    cbmScreen(ctx, T)
    cbmDirHeader(ctx, T, D, "CHARGER", "80", full ? T.c.ok : T.c.warn)
    cbmMid(ctx, T, level >= 0 ? pct + "%" : "--%", 32, full ? T.c.ok : T.c.warn, 3, 4)
    var cells = 12, filled = Math.round(pct / 100 * cells), pulse = Math.floor(((t || 0) * 6) % Math.max(1, filled + 2))
    for (var i = 0; i < cells; i++) {
        if (i < filled) ctx.fillStyle = !full && i === pulse ? T.c.accent : (full ? T.c.ok : T.c.warn)
        else if (!full && i === filled && ((t || 0) % 1.0) < 0.5) ctx.fillStyle = T.c.warn
        else ctx.fillStyle = T.c.unlit
        ctx.fillRect(10 + i * 9, 74, 7, 12)
    }
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 94, 114, 1)
    cbmDirRow(ctx, T, D, pct, D.clock(time), "CLK", 102, T.c.accent, T.c.warm)
    cbmPet(ctx, T, full ? "POWER FULL." : "LOADING POWER...", 7, 116, full ? T.c.ok : T.c.text, 1, 1)
    cbmReady(ctx, T, 132, Math.floor((t || 0) * 2) % 2 === 0, T.c.text)
}

function cbmBattery(ctx, T, D, time, level) {
    cbmScreen(ctx, T, T.c.low)
    cbmDirHeader(ctx, T, D, "LOW BATT", "!!", T.c.low)
    cbmMid(ctx, T, level + "%", 34, T.c.low, 3, 4)
    cbmBar(ctx, T, 10, 74, 12, Math.max(1, Math.round(level / 100 * 12)), T.c.low)
    cbmPet(ctx, T, "?OUT OF POWER", 7, 94, T.c.low, 1, 1)
    cbmPet(ctx, T, " ERROR", 7, 106, T.c.low, 1, 1)
    cbmDirRow(ctx, T, D, level, D.clock(time), "CLK", 120, T.c.accent, T.c.warm)
    cbmReady(ctx, T, 134, true, T.c.text)
}

function cbmNews(ctx, T, D, kind, time, lines, from, many, tint, blink, app) {
    var isCall = kind === "call", isMissed = kind === "missed"
    cbmScreen(ctx, T, isCall && blink ? T.c.ok : isMissed ? T.c.low : T.c.border)
    var hdr = isCall ? "CALL IN" : isMissed ? "MISSED" : (many ? "MSG X" + many : "MESSAGE")
    cbmDirHeader(ctx, T, D, hdr, T.el.diskId, isCall ? T.c.ok : isMissed ? T.c.low : T.c.warm)
    cbmMid(ctx, T, D.clock(time), 22, T.c.text, 1, 1)
    if (isCall) cbmMid(ctx, T, blink ? "((( RING )))" : " (  RING  ) ", 40, T.c.ok, 1, 2)
    else if (isMissed) cbmMid(ctx, T, "[X] MISSED", 40, T.c.low, 1, 2)
    else if (D.sign(app || "")) D.drawSign(ctx, app, 51, 34, 1, D.appTint(app, T.c.muted))
    else cbmMid(ctx, T, "[ NEW MAIL ]", 42, T.c.warn, 1, 1)

    var group = lines && lines.rawGroup ? cbmStr(D, lines.rawGroup) : ""
    var who = lines && lines.rawWho ? cbmStr(D, lines.rawWho) : ""
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 68, 114, 1)
    var y = 76
    if (group) { cbmMid(ctx, T, "\"" + cbmClip(group, 14) + "\"", y, T.c.warm, 1, 1); y += 14 }
    var wrapped = cbmWrap(who, 15, group ? 2 : 3)
    var bigName = wrapped.length === 1 && !group && wrapped[0].length <= 7
    var sy = wrapped.length === 1 && !group ? 88 : y
    for (var i = 0; i < wrapped.length; i++) cbmMid(ctx, T, wrapped[i], sy + i * 13, T.c.accent, bigName ? 2 : 1, bigName ? 2 : 1)
    cbmPet(ctx, T, isCall ? "OPEN TO ANSWER" : isMissed ? "LOAD\"LOG\",8" : "LOAD\"MSG\",8,1", 7, 134, T.c.text, 1, 1)
    if (T.el.cursor && blink) { ctx.fillStyle = T.c.text; ctx.fillRect(7, 145, 6, 7) }
}

function cbmTextPage(ctx, T, D, time, l, part, age) {
    cbmScreen(ctx, T)
    cbmDirHeader(ctx, T, D, l.rawGroup || l.rawWho || D.clock(time), l.parts > 1 ? ((part || 0) + 1) + "/" + l.parts : "TX", T.c.warm)
    var topY = 22
    if (l.rawGroup && l.rawWho) { cbmPet(ctx, T, "\"" + cbmClip(cbmStr(D, l.rawWho), 14) + "\"", 7, 21, T.c.warn, 1, 1); topY = 34 }
    var perPage = l.rawGroup ? 7 : 8
    if (l.rawList && l.rawList.length > 1) {
        var most = perPage * Math.max(1, l.parts || 3), rows = [], sum = 0, mi
        for (mi = l.rawList.length - 1; mi >= 0 && sum < most; mi--) {
            var ml = cbmWrap(cbmStr(D, l.rawList[mi]), 15, most)
            if (!ml.length) continue
            rows.unshift(ml); sum += ml.length
        }
        var items = []
        for (mi = 0; mi < rows.length; mi++) for (var mj = 0; mj < rows[mi].length; mj++) items.push({ text: rows[mi][mj], first: mj === 0 })
        if (items.length > most) items = items.slice(items.length - most)
        var mp = Math.min(part || 0, Math.max(1, Math.ceil(items.length / perPage)) - 1)
        for (mi = 0; mi < perPage && mp * perPage + mi < items.length; mi++) {
            var it = items[mp * perPage + mi], my = topY + mi * 12
            if (it.first) { ctx.fillStyle = T.c.warm; ctx.fillRect(7, my + 1, 4, 5) }
            cbmPet(ctx, T, it.text, 14, my, T.c.accent, 1, 1)
        }
    } else {
        var all = cbmWrap(cbmStr(D, l.rawBody || (l.lines ? l.lines.join(" ") : "")), 16, perPage * Math.max(1, l.parts || 1))
        var p = Math.min(part || 0, Math.max(1, Math.ceil(all.length / perPage)) - 1)
        for (var i = 0; i < perPage && p * perPage + i < all.length; i++) cbmPet(ctx, T, all[p * perPage + i], 7, topY + i * 12, T.c.accent, 1, 1)
    }
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 135, 114, 1)
    cbmPet(ctx, T, cbmStr(D, age || ""), 7, 141, T.c.text, 1, 1)
    var right = l.parts > 1 ? (((part || 0) + 1) + "/" + l.parts) : D.clock(time)
    cbmPet(ctx, T, right, 121 - right.length * 7, 141, T.c.warm, 1, 1)
}

function cbmMusic(ctx, T, D, time, lines, from, skip, loud, most, mode, playing) {
    cbmScreen(ctx, T)
    cbmDirHeader(ctx, T, D, T.el.musicTitle, "64", T.c.warm)
    cbmMid(ctx, T, D.clock(time), 21, T.c.text, 1, 1)
    if (loud >= 0 && most > 0) {
        cbmPet(ctx, T, "VOL", 7, 36, T.c.warn, 1, 1)
        cbmBar(ctx, T, 32, 35, 10, loud ? Math.max(1, Math.round(loud / most * 10)) : 0, T.c.warn)
    } else if (mode === "pause") {
        ctx.fillStyle = skip ? T.c.warn : T.c.ok; ctx.fillRect(36, 34, 56, 11)
        cbmMid(ctx, T, playing === false ? "PLAY" : "PAUSE", 36, T.c.bg, 1, 1)
    } else {
        var isSeek = mode === "seek"
        cbmPet(ctx, T, isSeek ? "<<" : "|<", 12, 36, skip < 0 ? T.c.warn : T.c.accent, 1, 1)
        cbmMid(ctx, T, isSeek ? "SEEK" : "TRK", 36, T.c.text, 1, 1)
        cbmPet(ctx, T, isSeek ? ">>" : ">|", 102, 36, skip > 0 ? T.c.warn : T.c.accent, 1, 1)
    }
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 52, 114, 1)
    var song = cbmStr(D, D.cleanSong(lines.rawSong, lines.rawArtist))
    var artist = cbmStr(D, D.cleanBand(lines.rawArtist))
    var sLines = cbmWrap(song, 15, 3), y = 60
    for (var i = 0; i < sLines.length; i++, y += 13) {
        cbmMid(ctx, T, i === 0 ? "\"" + cbmClip(sLines[i], 14) + (sLines.length === 1 ? "\"" : "") : sLines[i] + (i === sLines.length - 1 ? "\"" : ""), y, T.c.accent, 1, 1)
    }
    if (artist) {
        y += 6
        var aLines = cbmWrap(artist, 16, 2)
        for (i = 0; i < aLines.length; i++, y += 12) cbmMid(ctx, T, aLines[i], y, T.c.warm, 1, 1)
    }
    cbmPet(ctx, T, T.el.musicFooter, 7, 141, T.c.text, 1, 1)
    cbmPet(ctx, T, "PRG", 100, 141, T.c.ok, 1, 1)
}

function cbmWeather(ctx, T, D, w, step) {
    cbmScreen(ctx, T)
    var k = D.sky(w.code), tag = k === "clear" ? (w.day ? "CLEAR" : "NIGHT") : k.toUpperCase()
    cbmDirHeader(ctx, T, D, "WEATHER", tag.slice(0, 2), T.c.warm)
    cbmSky(ctx, T, D, w.code, w.day, step)
    cbmMid(ctx, T, String(w.now) + "\u00b0", 58, T.c.accent, 3, 4)
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 98, 114, 1)
    if (w.city) cbmMid(ctx, T, (w.here ? "*" : "") + "\"" + cbmClip(cbmStr(D, w.city), 12) + "\"", 108, T.c.warn, 1, 1)
    var hi = "\u2191" + w.high + "\u00b0", lo = "\u2193" + w.low + "\u00b0"
    cbmPet(ctx, T, hi, 14, 134, T.c.alarm, 1, 1)
    cbmPet(ctx, T, lo, 114 - lo.length * 7, 134, T.c.warm, 1, 1)
}

function cbmAlarm(ctx, T, D, h, m, below, rings) {
    cbmScreen(ctx, T, rings ? T.c.warn : T.c.border)
    cbmDirHeader(ctx, T, D, rings ? "WAKE UP!" : "ALARM", T.el.diskId, rings ? T.c.warn : T.c.alarm)
    cbmMid(ctx, T, D.hour(h) + ":" + D.two(m), 40, T.c.warn, 3, 4)
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 84, 114, 1)
    ctx.fillStyle = rings ? T.c.warn : T.c.text; ctx.fillRect(10, 98, 108, 15)
    cbmMid(ctx, T, cbmClip(cbmStr(D, D.tr(below)), 14), 102, T.c.bg, 1, 1)
    cbmReady(ctx, T, 132, rings, T.c.text)
}

function cbmCountdown(ctx, T, D, left) {
    cbmScreen(ctx, T)
    cbmDirHeader(ctx, T, D, "LIGHTS", String(left), T.c.warn)
    cbmMid(ctx, T, String(left), 34, T.c.accent, 3, 4)
    cbmBar(ctx, T, 19, 78, 10, Math.min(10, Math.max(0, left)), T.c.warn)
    cbmMid(ctx, T, "POKE 53280," + (left % 16), 106, T.c.warm, 1, 1)
    cbmReady(ctx, T, 130, left % 2 === 0, T.c.text)
}

function cbmClear(ctx, T, D, lines, done, rest) {
    if (done) {
        cbmScreen(ctx, T, T.c.ok)
        cbmDirHeader(ctx, T, D, "SCRATCHED", "OK", T.c.ok)
        cbmMid(ctx, T, "OK", 42, T.c.ok, 3, 4)
        cbmMid(ctx, T, "01,SCRATCHED", 96, T.c.accent, 1, 1)
        cbmReady(ctx, T, 130, true, T.c.text)
        return
    }
    cbmScreen(ctx, T, T.c.low)
    cbmDirHeader(ctx, T, D, D.tr("CLEAR?"), "!!", T.c.low)
    var group = lines && lines.rawGroup ? cbmStr(D, lines.rawGroup) : ""
    var who = lines && lines.rawWho ? cbmStr(D, lines.rawWho) : ""
    if (group) {
        cbmMid(ctx, T, "\"" + cbmClip(group, 14) + "\"", 34, T.c.warm, 1, 1)
        cbmMid(ctx, T, cbmClip(who, 15), 52, T.c.accent, 1, 1)
    } else {
        cbmMid(ctx, T, "\"" + cbmClip(who, 14) + "\"", 44, T.c.accent, 1, 1)
    }
    cbmPet(ctx, T, "SCRATCH FILE?", 7, 78, T.c.low, 1, 1)
    ctx.fillStyle = T.c.unlit; ctx.fillRect(7, 94, 114, 1)
    var yes = "-" + cbmStr(D, D.tr("YES")).slice(0, 5), no = "+" + cbmStr(D, D.tr("NO")).slice(0, 5)
    cbmPet(ctx, T, yes, 10, 108, T.c.low, 1, 1)
    cbmPet(ctx, T, no, 118 - no.length * 7, 108, T.c.ok, 1, 1)
    cbmBar(ctx, T, 10, 136, 12, Math.ceil((rest === undefined ? 1 : Math.max(0, Math.min(1, rest))) * 12), T.c.low)
}

// ---------- The 11 Screen Renderers ----------

function headerArgsForFace(T, D, n) {
    if (T.frame.header !== "bar") return [T.el.headerTitle || "LIGHTS", ""]
    if (!n) return [T.frame.style === "crt" ? "CB-8020" : (T.el.headerTitle || "LIGHTS"), T.frame.style === "crt" ? "OK" : ""]
    var l = n.mobile === "plane" ? "FLT MODE" : n.mobile === "none" ? D.tr("NO SIM") : n.mobile === "bars" ? (n.kind || "NET") : (T.el.headerTitle || "READY")
    var r = n.wifi > 0 ? ("WF:" + n.wifi + "/3") : ""
    return [l, r]
}

function face(ctx, T, D, time, level, colon, n) {
    if (T.frame.style === "cbm") { cbmFace(ctx, T, D, time, level, colon, n); return }
    var ha = headerArgsForFace(T, D, n)
    drawFrame(ctx, T, D, false, ha[0], ha[1])
    var box = contentBox(T)
    // CRT header: draw crisp 5-bar signal meter inside top bar next to network kind
    if (T.frame.style === "crt" && n && n.mobile === "bars") {
        var bx = (ha[0].length + 1) * 6 + 8
        for (var b = 0; b < 5; b++) {
            ctx.fillStyle = b < n.bars ? T.c.accent : T.c.unlit
            var bh = 3 + b * 2
            ctx.fillRect(bx + b * 4, 17 - bh, 3, bh)
        }
    }
    if (n && T.frame.header !== "bar" && T.frame.style !== "lcars") drawSignal(ctx, T, D, n, box)
    if (T.frame.style === "lcars" && n) drawSignal(ctx, T, D, n, { x: box.x, y: box.y - 2, w: box.w, h: 16, cx: box.cx })

    // Clean style face
    if (T.frame.style === "plain" && T.typo.clock === "sans") {
        var ccy = n ? 84 : 78
        drawText(ctx, T, D, D.day(time), 64, n ? 40 : 34, 12, T.c.accent, "center", 116, true)
        ctx.fillStyle = T.c.border; ctx.fillRect(46, n ? 51 : 45, 36, 1)
        drawBigClock(ctx, T, D, D.hour(time.getHours()), D.two(time.getMinutes()), colon, 64, ccy, T.c.text)
        if (level >= 0) drawBatteryShell(ctx, T, level, n ? 137 : 132)
        finishFrame(ctx, T, D, colon)
        return
    }
    // Digital 7-segment style face
    if (T.frame.style === "plain" && T.typo.clock === "7seg") {
        if (n) { ctx.fillStyle = T.c.border; ctx.fillRect(8, 24, 112, 1) }
        drawText(ctx, T, D, D.day(time), 64, n ? 38 : 30, 11, T.c.muted, "center", 116, true)
        drawBigClock(ctx, T, D, D.hour(time.getHours()), D.two(time.getMinutes()), colon, 64, n ? 80 : 74, T.c.accent)
        ctx.fillStyle = T.c.border; ctx.fillRect(8, 119, 112, 1)
        if (level >= 0) {
            var dCol = level <= 15 ? T.c.low : T.c.accent
            for (var dc = 0, don = Math.round(level / 100 * 10); dc < 10; dc++) {
                ctx.fillStyle = dc < don ? dCol : T.c.unlit
                ctx.fillRect(8 + dc * 7, 132, 5, 12)
            }
            segString(ctx, String(level), 100, 138, 8, 14, 2, dCol, T.c.unlit, true)
            drawText(ctx, T, D, "%", 115, 139, 10, dCol, "left", 14, true)
        }
        finishFrame(ctx, T, D, colon)
        return
    }
    // Terminal CRT style face
    if (T.frame.style === "crt") {
        drawText(ctx, T, D, "> " + D.day(time) + " <", 64, 42, 11, T.c.warm, "center", 112, true)
        drawBigClock(ctx, T, D, D.hour(time.getHours()), D.two(time.getMinutes()), colon, 64, 80, T.c.text)
        ctx.fillStyle = T.c.border; ctx.fillRect(10, 112, 108, 1)
        if (level >= 0) {
            var tCol = level <= 15 ? T.c.low : T.c.accent
            drawText(ctx, T, D, "PWR", 10, 127, 10, tCol, "left", 40, true)
            drawText(ctx, T, D, level + "%", 118, 127, 10, tCol, "right", 44, true)
            drawBar(ctx, T, 10, 137, 108, 9, level / 100, tCol)
        }
        finishFrame(ctx, T, D, colon)
        return
    }

    var topOff = T.frame.header === "bar" ? 22 : (n ? 18 : 6)
    var cy = box.y + topOff + Math.round((box.h - topOff - 32) / 2)
    drawText(ctx, T, D, D.day(time), box.cx, cy - 30, 11, T.c.muted, "center", box.w - 4, true)
    if (T.frame.dividers) { ctx.fillStyle = T.c.unlit; ctx.fillRect(box.x + 6, cy - 21, box.w - 12, 1) }
    drawBigClock(ctx, T, D, D.hour(time.getHours()), D.two(time.getMinutes()), colon, box.cx, cy + 2, T.c.accent)
    if (T.frame.dividers) { ctx.fillStyle = T.c.unlit; ctx.fillRect(box.x + 6, cy + 26, box.w - 12, 1) }
    if (level >= 0) {
        var batCol = level <= 15 ? T.c.low : level >= 80 ? T.c.ok : T.c.accent
        var by = box.y + box.h - (T.el.footer && T.frame.style !== "lcars" ? 26 : 16)
        var bw = Math.min(58, box.w - 38)
        drawBar(ctx, T, box.x + 4, by - 4, bw, 8, level / 100, batCol)
        drawText(ctx, T, D, level + "%", box.x + bw + 10, by, 10.5, level <= 15 ? T.c.low : T.c.text, "left", 36, true)
    }
    finishFrame(ctx, T, D, colon)
}

function charge(ctx, T, D, time, level, t) {
    if (T.frame.style === "cbm") { cbmCharge(ctx, T, D, time, level, t); return }
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level)), full = pct >= 100
    var col = full ? T.c.ok : T.c.warn

    // Digital 7-segment: vertical segmented battery shell on left + giant 7-seg % on right
    if (T.frame.style === "plain" && T.typo.clock === "7seg") {
        drawFrame(ctx, T, D, false, "", "")
        var dCol = full ? T.c.ok : T.c.alarm
        ctx.strokeStyle = dCol; ctx.lineWidth = 2; ctx.strokeRect(11, 20, 32, 86)
        ctx.fillStyle = dCol; ctx.fillRect(20, 14, 14, 6)
        var segs = 10, filled = Math.round(pct / 100 * segs), pulse = Math.floor(((t || 0) * 6) % Math.max(1, filled + 2))
        for (var i = 0; i < segs; i++) {
            var sy = 97 - i * 8
            if (i < filled) ctx.fillStyle = !full && i === pulse ? T.c.text : dCol
            else if (!full && i === filled && ((t || 0) % 1.0) < 0.5) ctx.fillStyle = T.c.warn
            else ctx.fillStyle = T.c.unlit
            ctx.fillRect(15, sy, 24, 5.5)
        }
        var ps = String(pct)
        segString(ctx, ps, 88, 58, ps.length > 2 ? 17 : 22, 44, 4, dCol, T.c.unlit, true)
        drawText(ctx, T, D, full ? "FULL" : "CHG %", 88, 95, 11, T.c.muted, "center", 64, true)
        ctx.fillStyle = T.c.border; ctx.fillRect(8, 118, 112, 1)
        segString(ctx, D.clock(time), 64, 140, 10, 16, 2.2, T.c.text, T.c.unlit, true)
        finishFrame(ctx, T, D, false)
        return
    }
    // Terminal CRT: framed 12-cell sweep bar + [ CHARGING... ]
    if (T.frame.style === "crt") {
        drawFrame(ctx, T, D, false, "> PWR_CHG", D.clock(time))
        drawText(ctx, T, D, pct + "%", 64, 62, 34, full ? T.c.text : T.c.warn, "center", 116, true)
        var cells = 12, fl = Math.round(pct / 100 * cells), pl = Math.floor(((t || 0) * 6) % Math.max(1, fl + 2))
        var x = 10, y = 92, w = 108, h = 22, gap = 2, cw = Math.floor((w - (cells - 1) * gap) / cells)
        ctx.strokeStyle = T.c.border; ctx.lineWidth = 1; ctx.strokeRect(x - 2.5, y - 2.5, w + 5, h + 5)
        for (var ci = 0; ci < cells; ci++) {
            if (ci < fl) ctx.fillStyle = !full && ci === pl ? T.c.text : (full ? T.c.ok : T.c.warn)
            else if (!full && ci === fl && ((t || 0) % 1.0) < 0.5) ctx.fillStyle = T.c.warn
            else ctx.fillStyle = T.c.grid
            ctx.fillRect(x + ci * (cw + gap), y, cw, h)
        }
        drawText(ctx, T, D, full ? "[ CHARGED ]" : "[ CHARGING... ]", 64, 136, 11, full ? T.c.ok : T.c.warm, "center", 116, true)
        finishFrame(ctx, T, D, false)
        return
    }

    drawFrame(ctx, T, D, false, "POWER", D.clock(time))
    var box = contentBox(T)
    if (T.el.charge === "ring") {
        var r = 42, rcy = 66, start = -Math.PI / 2, end = start + Math.PI * 2 * (pct / 100)
        ctx.strokeStyle = T.c.surface; ctx.lineWidth = 6
        ctx.beginPath(); ctx.arc(64, rcy, r, 0, Math.PI * 2); ctx.stroke()
        ctx.strokeStyle = col; ctx.lineCap = "round"
        if (pct > 0) { ctx.beginPath(); ctx.arc(64, rcy, r, start, end); ctx.stroke() }
        if (!full && pct > 4) {
            var pa = start + (end - start) * (((t || 0) % 1.8) / 1.8)
            ctx.fillStyle = T.c.text
            ctx.beginPath(); ctx.arc(64 + Math.cos(pa) * r, rcy + Math.sin(pa) * r, 3, 0, Math.PI * 2); ctx.fill()
        }
        drawBoltIcon(ctx, 64, rcy - 17, 1.0, col)
        drawText(ctx, T, D, pct + "%", 64, rcy + 10, 24, T.c.text, "center", 76, true)
        roundRect(ctx, 34, 126, 60, 22, 11)
        ctx.fillStyle = T.c.surface; ctx.fill()
        ctx.strokeStyle = T.c.border; ctx.lineWidth = 1; ctx.stroke()
        drawText(ctx, T, D, D.clock(time), 64, 137.5, 12, T.c.text, "center", 54, true)
    } else {
        if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
            drawText(ctx, T, D, D.clock(time), box.cx, box.y + 8, 11, T.c.muted, "center", box.w, true)
        }
        var mid = box.y + Math.round(box.h * 0.44)
        drawBigNumber(ctx, T, D, pct + "%", box.cx, mid, col)
        ctx.globalAlpha = full ? 1 : (0.55 + 0.45 * Math.sin(t * 4))
        drawText(ctx, T, D, full ? "CHARGED" : (T.el.prompt + "CHARGING"), box.cx, mid + 30, 10, col, "center", box.w, true)
        ctx.globalAlpha = 1
        drawBar(ctx, T, box.x + 6, mid + 44, box.w - 12, 10, pct / 100, col)
    }
    finishFrame(ctx, T, D, Math.floor(t * 2) % 2 === 0)
}

function battery(ctx, T, D, time, level) {
    if (T.frame.style === "cbm") { cbmBattery(ctx, T, D, time, level); return }
    if (T.frame.style === "plain" && T.typo.clock === "sans") {
        drawFrame(ctx, T, D, true, "", "")
        drawText(ctx, T, D, D.clock(time), 64, 13, 12, T.c.muted, "center", 116, true)
        var bx = 30, by = 48, bw = 64, bh = 34
        ctx.strokeStyle = T.c.low; ctx.lineWidth = 3; roundRect(ctx, bx, by, bw, bh, 6); ctx.stroke()
        ctx.fillStyle = T.c.low; roundRect(ctx, bx + bw + 3, by + 10, 5, 14, 2); ctx.fill()
        roundRect(ctx, bx + 6, by + 6, Math.max(6, Math.round((bw - 12) * Math.max(0, level) / 100)), bh - 12, 3); ctx.fill()
        drawText(ctx, T, D, level + "%", 64, 118, 30, T.c.low, "center", 116, true)
        finishFrame(ctx, T, D, true)
        return
    }
    if (T.frame.style === "plain" && T.typo.clock === "7seg") {
        drawFrame(ctx, T, D, true, "", "")
        segString(ctx, D.clock(time), 64, 17, 9, 14, 2, T.c.muted, T.c.unlit, true)
        ctx.fillStyle = T.c.border; ctx.fillRect(8, 30, 112, 1)
        ctx.strokeStyle = T.c.low; ctx.lineWidth = 2.5; ctx.strokeRect(26, 44, 70, 34)
        ctx.fillStyle = T.c.low; ctx.fillRect(96, 54, 6, 14)
        for (var bi = 0, bn = Math.max(1, Math.round(level / 100 * 6)); bi < 6; bi++) {
            ctx.fillStyle = bi < bn ? T.c.low : T.c.unlit
            ctx.fillRect(32 + bi * 10, 50, 7, 22)
        }
        segString(ctx, String(level), 58, 118, 22, 40, 4, T.c.low, T.c.unlit, true)
        drawText(ctx, T, D, "%", 90, 124, 16, T.c.low, "left", 24, true)
        finishFrame(ctx, T, D, true)
        return
    }
    if (T.frame.style === "crt") {
        drawFrame(ctx, T, D, true, "! PWR_LOW", D.clock(time))
        ctx.strokeStyle = T.c.low; ctx.lineWidth = 1.5; ctx.strokeRect(14.5, 42.5, 99, 32)
        drawText(ctx, T, D, "LOW BATTERY", 64, 58.5, 12, T.c.low, "center", 94, true)
        drawText(ctx, T, D, level + "%", 64, 108, 34, T.c.low, "center", 116, true)
        drawBar(ctx, T, 12, 134, 104, 10, Math.max(0.08, level / 100), T.c.low)
        finishFrame(ctx, T, D, true)
        return
    }
    drawFrame(ctx, T, D, true, "LOW BATT", D.clock(time))
    var box = contentBox(T)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, D.clock(time), box.cx, box.y + 8, 11, T.c.muted, "center", box.w, true)
    }
    var mid = box.y + Math.round(box.h * 0.45)
    drawBigNumber(ctx, T, D, level + "%", box.cx, mid, T.c.low)
    drawText(ctx, T, D, "LOW BATTERY", box.cx, mid + 32, 10, T.c.low, "center", box.w, true)
    drawBar(ctx, T, box.x + 8, mid + 46, box.w - 16, 8, Math.max(0.05, level / 100), T.c.low)
    finishFrame(ctx, T, D, true)
}

function callBig(ctx, T, D, time, line, blink) {
    if (T.frame.style === "cbm") { cbmNews(ctx, T, D, "call", time, { rawGroup: "", rawWho: line, rawApp: "" }, 0, "", T.c.ok, blink, ""); return }
    drawFrame(ctx, T, D, false, "CALL", D.clock(time))
    var box = contentBox(T)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, D.clock(time), box.cx, box.y + 8, 11, T.c.muted, "center", box.w, true)
    }
    var mid = box.y + Math.round(box.h * 0.46)
    drawText(ctx, T, D, D.tr("Incoming call"), box.cx, mid - 22, 10.5, blink ? T.c.ok : T.c.muted, "center", box.w, true)
    drawText(ctx, T, D, line, box.cx, mid + 10, 18, T.c.text, "center", box.w - 4, true)
    finishFrame(ctx, T, D, blink)
}

function news(ctx, T, D, kind, time, lines, from, many, tint, blink, app) {
    if (T.frame.style === "cbm") { cbmNews(ctx, T, D, kind, time, lines, from, many, tint, blink, app); return }
    var alert = kind === "missed"
    var col = kind === "call" ? T.c.ok : kind === "missed" ? T.c.low : D.appTint(app, tint || T.c.accent)
    var tag = kind === "message" ? (app || D.tr("New message")) : kind === "missed" ? D.tr("Missed call") : D.tr("Incoming call")
    drawFrame(ctx, T, D, alert, tag, D.clock(time))
    var box = contentBox(T)
    var topY = box.y + (T.frame.header === "bar" ? 24 : 22)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, D.clock(time), box.cx, box.y + 8, 11, T.c.muted, "center", box.w, true)
    }

    // Badge / Card
    if (T.frame.cardRadius > 0 || T.frame.style === "plain") {
        roundRect(ctx, box.x + 2, topY, box.w - 4, box.h - (topY - box.y) - 10, T.frame.cardRadius)
        ctx.fillStyle = T.c.surface; ctx.fill()
        ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.stroke()
    }
    var iconY = topY + 20
    if (kind === "message" && D.sign(app || "")) {
        D.drawSign(ctx, app, Math.round(box.cx - 13 - (many ? 10 : 0)), iconY - 12, 1, col)
        if (many) drawText(ctx, T, D, "x" + many, box.cx + 18, iconY, 13, T.c.text, "left", 28, true)
    } else {
        drawText(ctx, T, D, (many ? many + " " : "") + tag, box.cx, iconY, 10.5, blink || kind !== "call" ? col : T.c.muted, "center", box.w - 10, true)
    }

    var y = iconY + 26
    if (lines.rawGroup) {
        drawText(ctx, T, D, lines.rawGroup, box.cx, y, 10.5, T.c.accent, "center", box.w - 10, true)
        y += 17
    }
    var whoStr = lines.rawWho || (lines.who ? lines.who.join(" ") : "")
    var wrapped = wrapStr(ctx, T, D, whoStr, 13, box.w - 12, 3, true)
    for (var i = 0; i < wrapped.length; i++, y += 17) {
        drawText(ctx, T, D, wrapped[i], box.cx, y, 13, T.c.text, "center", box.w - 10, true)
    }
    finishFrame(ctx, T, D, blink)
}

function textPage(ctx, T, D, time, l, part, age, tint, app) {
    if (T.frame.style === "cbm") { cbmTextPage(ctx, T, D, time, l, part, age); return }
    var col = D.appTint(app, tint || T.c.accent)
    var sender = l.rawWho || l.head || D.tr("New message")
    drawFrame(ctx, T, D, false, sender, D.clock(time))
    var box = contentBox(T)
    var topY = box.y + (T.frame.header === "bar" ? 20 : 18)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, sender, box.x + 2, box.y + 8, 10.5, col, "left", box.w - 38, true)
        drawText(ctx, T, D, D.clock(time), box.x + box.w - 2, box.y + 8, 9.5, T.c.muted, "right", 36, false)
    }
    if (l.rawGroup) {
        drawText(ctx, T, D, l.rawGroup, box.x + 2, topY + 2, 9.5, T.c.accent, "left", box.w - 4, true)
        topY += 14
    }

    var bodySz = T.typo.text === "bitmap" ? 9 : 11
    var step = T.typo.text === "bitmap" ? 11 : 15
    var availH = (box.y + box.h - 18) - topY
    var perPage = Math.max(3, Math.floor(availH / step))
    var rows = []
    if (l.rawList && l.rawList.length > 1) {
        for (var m = 0; m < l.rawList.length; m++) {
            var ml = wrapStr(ctx, T, D, l.rawList[m], bodySz, box.w - 10, perPage * 3, false)
            for (var j = 0; j < ml.length; j++) rows.push({ text: ml[j], first: j === 0 })
        }
        if (rows.length > perPage * 3) rows = rows.slice(rows.length - perPage * 3)
    } else {
        var sl = wrapStr(ctx, T, D, l.rawBody || "", bodySz, box.w - 4, perPage * 3, false)
        for (var k = 0; k < sl.length; k++) rows.push({ text: sl[k], first: false })
    }
    var start = part * perPage
    for (var i = 0; i < perPage && start + i < rows.length; i++) {
        var ry = topY + 6 + i * step
        if (rows[start + i].first) {
            ctx.fillStyle = col
            ctx.fillRect(box.x + 1, ry - 3, 3, 6)
        }
        drawText(ctx, T, D, rows[start + i].text, box.x + (rows[start + i].first ? 7 : 2), ry, bodySz, T.c.text, "left", box.w - 8, false)
    }
    var footY = box.y + box.h - 7
    drawText(ctx, T, D, age || "", box.x + 2, footY, 9, T.c.muted, "left", box.w - 30, false)
    if (l.parts > 1) drawText(ctx, T, D, (part + 1) + "/" + l.parts, box.x + box.w - 2, footY, 9, T.c.muted, "right", 28, false)
    finishFrame(ctx, T, D, false)
}

function clear(ctx, T, D, lines, done, rest) {
    if (T.frame.style === "cbm") { cbmClear(ctx, T, D, lines, done, rest); return }
    drawFrame(ctx, T, D, !done, done ? D.tr("CLEARED") : D.tr("CLEAR?"), "")
    var box = contentBox(T)
    if (done) {
        drawText(ctx, T, D, D.tr("CLEARED"), box.cx, box.y + Math.round(box.h * 0.5), 16, T.c.ok, "center", box.w - 4, true)
        finishFrame(ctx, T, D, false)
        return
    }
    var topY = box.y + (T.frame.header === "bar" ? 26 : 22)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, D.tr("CLEAR?"), box.cx, topY, 14, T.c.low, "center", box.w - 4, true)
    }
    var who = lines.rawWho || (lines.who ? lines.who.join(" ") : "")
    drawText(ctx, T, D, who, box.cx, box.y + Math.round(box.h * 0.48), 12.5, T.c.text, "center", box.w - 6, true)

    var btnY = box.y + box.h - 24
    drawText(ctx, T, D, "- " + D.tr("YES"), box.x + 4, btnY, 11, T.c.low, "left", box.w / 2, true)
    drawText(ctx, T, D, "+ " + D.tr("NO"), box.x + box.w - 4, btnY, 11, T.c.text, "right", box.w / 2, true)
    if (rest !== undefined) drawBar(ctx, T, box.x + 4, box.y + box.h - 10, box.w - 8, 5, rest, T.c.muted)
    finishFrame(ctx, T, D, false)
}

function music(ctx, T, D, time, lines, from, skip, loud, most, mode, playing) {
    if (T.frame.style === "cbm") { cbmMusic(ctx, T, D, time, lines, from, skip, loud, most, mode, playing); return }
    drawFrame(ctx, T, D, false, D.tr("MUSIC"), D.clock(time))
    var box = contentBox(T)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, D.clock(time), box.cx, box.y + 8, 11, T.c.muted, "center", box.w, true)
    }
    var ctrlY = box.y + (T.frame.header === "bar" ? 30 : 32)
    if (loud >= 0 && most > 0) {
        drawText(ctx, T, D, "VOL " + loud + "/" + most, box.cx, ctrlY - 6, 9.5, T.c.warn, "center", box.w, true)
        drawBar(ctx, T, box.x + 4, ctrlY + 4, box.w - 8, 8, loud / most, T.c.warn)
    } else {
        var badge = mode === "pause" ? (playing === false ? "PAUSED" : "PLAYING") : mode === "seek" ? "<< SEEK >>" : "|< TRACK >|"
        var bCol = skip ? T.c.warn : (mode === "pause" ? T.c.ok : T.c.accent)
        if (T.frame.cardRadius > 0) {
            roundRect(ctx, box.x + 8, ctrlY - 10, box.w - 16, 20, T.frame.cardRadius)
            ctx.fillStyle = T.c.surface; ctx.fill()
        }
        drawText(ctx, T, D, badge, box.cx, ctrlY, 10.5, bCol, "center", box.w - 8, true)
    }

    var song = D.cleanSong(lines.rawSong, lines.rawArtist)
    var artist = D.cleanBand(lines.rawArtist)
    var sLines = wrapStr(ctx, T, D, song || D.tr("MUSIC"), 12.5, box.w - 6, 3, true)
    var y = ctrlY + 28
    for (var i = 0; i < sLines.length; i++, y += 17) {
        drawText(ctx, T, D, sLines[i], box.cx, y, 12.5, T.c.text, "center", box.w - 4, true)
    }
    if (artist) drawText(ctx, T, D, artist, box.cx, Math.min(box.y + box.h - 14, y + 6), 10.5, T.c.accent, "center", box.w - 4, false)
    finishFrame(ctx, T, D, false)
}

function weather(ctx, T, D, w, step) {
    if (T.frame.style === "cbm") { cbmWeather(ctx, T, D, w, step); return }
    drawFrame(ctx, T, D, false, "WEATHER", w.here ? "GPS" : "")
    var box = contentBox(T)
    var skyY = box.y + (T.frame.header === "bar" ? 32 : 28)
    drawSky(ctx, T, D, w.code, w.day, step, box.cx, skyY)

    var tempY = skyY + 38
    drawBigNumber(ctx, T, D, w.now + "\u00b0", box.cx, tempY, T.c.text)

    var cityY = tempY + 30
    drawText(ctx, T, D, (w.here ? "\u2022 " : "") + w.city, box.cx, cityY, 11.5, T.c.accent, "center", box.w - 4, true)
    drawText(ctx, T, D, "\u2191" + w.high + "\u00b0  \u2193" + w.low + "\u00b0", box.cx, cityY + 17, 10.5, T.c.warm, "center", box.w - 4, true)
    finishFrame(ctx, T, D, false)
}

function alarm(ctx, T, D, h, m, below, rings) {
    if (T.frame.style === "cbm") { cbmAlarm(ctx, T, D, h, m, below, rings); return }
    drawFrame(ctx, T, D, rings, D.tr("ALARM"), "")
    var box = contentBox(T)
    var topY = box.y + (T.frame.header === "bar" ? 28 : 24)
    if (T.frame.header !== "bar" && T.frame.style !== "lcars") {
        drawText(ctx, T, D, D.tr("ALARM"), box.cx, topY, 11, rings ? T.c.alarm : T.c.muted, "center", box.w, true)
    }
    drawBigClock(ctx, T, D, D.hour(h), D.two(m), true, box.cx, box.y + Math.round(box.h * 0.5), rings ? T.c.text : T.c.alarm)
    drawText(ctx, T, D, D.tr(below), box.cx, box.y + box.h - 20, 11.5, T.c.text, "center", box.w - 4, true)
    finishFrame(ctx, T, D, rings)
}

function countdown(ctx, T, D, left) {
    if (T.frame.style === "cbm") { cbmCountdown(ctx, T, D, left); return }
    drawFrame(ctx, T, D, false, "LIGHTS", "")
    var box = contentBox(T)
    var mid = box.y + Math.round(box.h * 0.44)
    drawBigNumber(ctx, T, D, String(left), box.cx, mid, T.c.text)
    drawBar(ctx, T, box.x + 8, mid + 32, box.w - 16, 8, Math.min(10, left) / 10, T.c.warn)
    drawText(ctx, T, D, "LIGHTS", box.cx, mid + 50, 10.5, T.c.accent, "center", box.w, true)
    finishFrame(ctx, T, D, false)
}

    return {
      parseConfig: parseConfig,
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
var THEME_MAX_BYTES = 65536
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
    var s = String(name || "").trim(), m = kind === "message" ? s.match(/^(.+?)\s*:\s+(.+)$/) : null
    var group = m ? m[1].trim() : "", who = m ? m[2].trim() : s
    if (!who) { who = group; group = "" }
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
function renderHelpers() {
    return {
        tr: tr, day: day, two: two, hour: hour, clock: clock, latin: latin, sky: sky,
        sign: sign, drawSign: drawSign, appTint: appTint, ellipsis: ellipsis, wrapText: wrapText,
        cleanBand: cleanBand, cleanSong: cleanSong
    }
}
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

// The page's own words in other languages, and the days from Sunday on. A new language: one more block
var WORDS = {
    cs: {
        "days": ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"],
        "NO SIM": "BEZ SIM", "NEW": "NOVÉ", "HIDDEN": "SKRYTÉ", "MUSIC": "HUDBA", "ALARM": "BUDÍK", "SNOOZE": "ODLOŽENO",
        "New message": "Nová zpráva", "New messages": "Nové zprávy", "Missed call": "Zmeškaný hovor", "Missed calls": "Zmeškané hovory", "Incoming call": "Příchozí hovor",
        "CLEAR?": "SMAZAT?", "CLEARED": "SMAZÁNO", "YES": "ANO", "NO": "NE", "HERE": "TADY",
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
function alarm(ctx, h, m, below, rings) {
    if (richTheme) { TR.alarm(ctx, richTheme, renderHelpers(), h, m, below, rings); return }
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
function face(ctx, time, level, colon, n) {
    if (richTheme) { TR.face(ctx, richTheme, renderHelpers(), time, level, colon, n); return }
    board(ctx)
    if (n) signal(ctx, n)
    dotsMid(ctx, SMALL, day(time), n ? 9 : 5, WHITE)
    bigClock(ctx, time.getHours(), time.getMinutes(), colon, BLUE, n ? 3 : 0)
    if (level >= 0) dotsMid(ctx, SMALL, level + "%", n ? 32 : 30, level <= 15 ? LOW : WHITE)
}

function charge(ctx, time, level, t) {
    if (richTheme) { TR.charge(ctx, richTheme, renderHelpers(), time, level, t); return }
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

function battery(ctx, time, level) {
    if (richTheme) { TR.battery(ctx, richTheme, renderHelpers(), time, level); return }
    board(ctx)
    dotsMid(ctx, SMALL, clock(time), 5, WHITE)
    picture(ctx, CELL, 5, 15, LOW)
    ctx.fillStyle = LOW
    for (var c = 0; c < Math.max(1, Math.round(level / 100 * 12)); c++)
        for (var r = 0; r < 4; r++) dot(ctx, 8 + c, 18 + r)
    var l = word(latin(level + "%")), left = Math.floor((30 - l.width) / 2)
    for (var i = 0; i < l.cells.length; i++) dot(ctx, l.cells[i][0] + left, 31 + l.cells[i][1])
}

function callBig(ctx, time, line, letters, blink) {
    if (richTheme) { TR.callBig(ctx, richTheme, renderHelpers(), time, line, blink); return }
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
function music(ctx, time, lines, from, skip, loud, most, mode, playing) {
    if (richTheme) { TR.music(ctx, richTheme, renderHelpers(), time, lines, from, skip, loud, most, mode, playing); return }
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
function weather(ctx, w, step) {
    if (richTheme) { TR.weather(ctx, richTheme, renderHelpers(), w, step); return }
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
function countdown(ctx, left) {
    if (richTheme) { TR.countdown(ctx, richTheme, renderHelpers(), left); return }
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
// "Group: person" becomes two names, the group above in blue. Four lines in all.
function newsLines(kind, name, app) {
    var s = latin(String(name).slice(0, NAME)).trim(), m = kind === "message" ? s.match(/^(.+?)\s*:\s+(.+)$/) : null
    if (/^[+\d][\d\s()\/-]{8,}$/.test(s)) s = twoLines(s)
    var who = wrap(m ? m[2] : s, 62), group = m ? wrap(m[1], 62) : []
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
function news(ctx, kind, time, lines, from, many, tint, blink, app) {
    if (richTheme) { TR.news(ctx, richTheme, renderHelpers(), kind, time, lines, from, many, tint, blink, app); return }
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
// character, from \uE000 on, the heart last. In names they are left out as before, and so is here what is not among them.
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
    { of: "", rows: [".........",".rrr.rrr.","rrrrrrrrr","rrrrrrrrr","rrrrrrrrr",".rrrrrrr.","..rrrrr..","...rrr...","....r...."] }
]
var TINTS = { "y": "#ffd02e", "k": "#000000", "w": WHITE, "b": BLUE, "r": LOW, "o": "#ff8a1f", "s": "#ffc83d", "g": GREEN }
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
    var s = latin(String(name).slice(0, NAME)).trim(), m = s.match(/^(.+?)\s*:\s+(.+)$/), group = m ? m[1] : "", who = m ? m[2] : s
    if (!m && app && !sign(app) && s.indexOf(latin(app)) < 0) group = latin(app)
    if (!word(who).width) who = latin(tr("New message"))
    var list = typeof body === "string" ? [] : body || []                           // several, the oldest first
    var text = said(list.length ? list[list.length - 1] : body), faces = /[\uE000-\uE0FF]/.test(list.length > 1 ? said(list.join(" ")) : text)     // these are higher than letters
    var beside = !group && word(who).width <= 46, room = (beside ? 6 : 5) - (faces ? 1 : 0), most = room * 3
    var raw = cleanWho("message", name, app)
    var rawBody = String(list.length ? list[list.length - 1] : body || "").trim()
    var rawList = list.length > 1 ? list.slice() : null
    var row = list.length > 1 ? inRow(list, room) : null
    if (row && row.many) return { head: beside ? who : group ? cut(group, 46) : "", who: beside ? "" : person(who), room: room, lines: row.lines, first: row.first, at: row.at, step: faces ? 19 : 17, big: null, parts: row.parts,
                                  rawGroup: raw.group, rawWho: raw.who, rawBody: rawBody, rawList: rawList, rawApp: String(app || "") }
    var all = wrap(text, 62)
    if (all.length > most) { all = all.slice(0, most); all[most - 1] = cut(all[most - 1] + " ....", 62).replace(/[ .]*$/, "..") }
    return { head: beside ? who : group ? cut(group, 46) : "", who: beside ? "" : person(who), room: room, lines: all, step: faces ? 19 : 17, big: bigLines(text, beside), parts: Math.max(1, Math.ceil(all.length / room)),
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
    if (richTheme) { TR.textPage(ctx, richTheme, renderHelpers(), time, l, part, age, tint, app); return }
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
function clear(ctx, lines, done, rest) {
    if (richTheme) { TR.clear(ctx, richTheme, renderHelpers(), lines, done, rest); return }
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

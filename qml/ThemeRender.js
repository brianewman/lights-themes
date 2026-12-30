.pragma library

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

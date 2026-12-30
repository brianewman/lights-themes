// Lights Theme (API v1) — Clean
// Format: ES5 JavaScript (QtQuick 2.6 Canvas 2D + browser compatible, 128 x 160)

theme.api = 1
theme.id = "clean"
theme.name = "Clean"
theme.author = "Brian Newman"
theme.version = "1.0"
theme.description = "Crisp modern sans-serif typography, smooth vector icons, subtle dark pills."

// Clean theme: crisp modern sans-serif typography, smooth vector icons, subtle dark pills.
// Strictly ES5 and QtQuick 2.6 Canvas 2D compatible (128 x 160).

var BG = "#000000"
var CARD = "#13181d"
var BORDER = "#253038"
var TEXT = "#f2f6f9"
var MUTED = "#8797a4"
var DIM = "#36424c"
var ACCENT = "#64c8dc"
var BLUE = "#5ab9ff"
var GREEN = "#34d378"
var AMBER = "#ffaa3c"
var RED = "#ff5548"
var YELLOW = "#f6c945"

function bg(ctx) {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, 128, 160)
}

function pill(ctx, D, x, y, w, h, r, fill, stroke) {
    D.roundRect(ctx, x, y, w, h, r)
    if (fill) { ctx.fillStyle = fill; ctx.fill() }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke() }
}

function topTime(ctx, time) {
    ctx.fillStyle = MUTED
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(time, 64, 13)
}

function drawSignal(ctx, D, n) {
    if (!n) return
    if (n.mobile === "plane") {
        ctx.save()
        ctx.strokeStyle = TEXT
        ctx.lineWidth = 1.6
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(10, 12); ctx.lineTo(22, 12)
        ctx.moveTo(16, 7); ctx.lineTo(14, 17)
        ctx.moveTo(11, 10); ctx.lineTo(10, 14)
        ctx.stroke()
        ctx.restore()
    } else if (n.mobile === "none") {
        ctx.fillStyle = MUTED
        ctx.font = "bold 9px sans-serif"
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText(D.tr("NO SIM"), 8, 13)
    } else if (n.mobile === "bars") {
        for (var i = 0; i < 5; i++) {
            var bh = 3 + i * 2.2
            ctx.fillStyle = i < n.bars ? TEXT : DIM
            D.roundRect(ctx, 8 + i * 4.5, 18 - bh, 3, bh, 1)
            ctx.fill()
        }
        if (n.kind) {
            ctx.fillStyle = MUTED
            ctx.font = "bold 9px sans-serif"
            ctx.textAlign = "left"
            ctx.textBaseline = "middle"
            ctx.fillText(n.kind, 33, 14)
        }
    }
    if (n.wifi > 0) {
        ctx.save()
        var wx = 113, wy = 17
        ctx.fillStyle = n.wifi >= 1 ? TEXT : DIM
        ctx.beginPath(); ctx.arc(wx, wy, 1.5, 0, Math.PI * 2); ctx.fill()
        ctx.lineCap = "round"
        ctx.lineWidth = 1.5
        for (var a = 1; a <= 2; a++) {
            ctx.strokeStyle = n.wifi >= a + 1 ? TEXT : DIM
            ctx.beginPath()
            ctx.arc(wx, wy, a * 3.6 + 1, Math.PI * 1.22, Math.PI * 1.78)
            ctx.stroke()
        }
        ctx.restore()
    }
}

function drawBatteryPill(ctx, D, level, y) {
    if (level < 0) return
    var low = level <= 15
    var col = low ? RED : level >= 80 ? GREEN : ACCENT
    var bx = 24, bw = 44, bh = 10, by = y - 5
    // Small vector battery body
    ctx.strokeStyle = low ? RED : MUTED
    ctx.lineWidth = 1.3
    D.roundRect(ctx, bx, by, bw, bh, 2.5)
    ctx.stroke()
    ctx.fillStyle = low ? RED : MUTED
    D.roundRect(ctx, bx + bw + 1.5, by + 2.8, 2.5, bh - 5.6, 1)
    ctx.fill()
    var fw = Math.max(2, Math.round((bw - 4) * Math.min(100, level) / 100))
    ctx.fillStyle = col
    D.roundRect(ctx, bx + 2, by + 2, fw, bh - 4, 1.5)
    ctx.fill()
    ctx.fillStyle = low ? RED : TEXT
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(level + "%", bx + bw + 9, y + 0.5)
}

function face(ctx, D, time, level, colon, n) {
    ctx.save()
    bg(ctx)
    if (n) drawSignal(ctx, D, n)
    var h = D.hour(time.getHours()), m = D.two(time.getMinutes())
    var cy = n ? 84 : 78

    // Date above clock
    ctx.fillStyle = ACCENT
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.day(time), 64, n ? 40 : 34)

    // Subtle hairline separator
    ctx.fillStyle = BORDER
    ctx.fillRect(46, n ? 51 : 45, 36, 1)

    // Large crisp time
    ctx.font = "bold 40px sans-serif"
    ctx.textBaseline = "middle"
    ctx.fillStyle = TEXT
    if (h.length === 1) {
        ctx.textAlign = "right"
        ctx.fillText(h, 52, cy)
        ctx.textAlign = "left"
        ctx.fillText(m, 64, cy)
        ctx.fillStyle = colon ? ACCENT : DIM
        ctx.beginPath(); ctx.arc(58, cy - 8, 2.5, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(58, cy + 7, 2.5, 0, Math.PI * 2); ctx.fill()
    } else {
        ctx.textAlign = "right"
        ctx.fillText(h, 58, cy)
        ctx.textAlign = "left"
        ctx.fillText(m, 70, cy)
        ctx.fillStyle = colon ? ACCENT : DIM
        ctx.beginPath(); ctx.arc(64, cy - 8, 2.5, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.arc(64, cy + 7, 2.5, 0, Math.PI * 2); ctx.fill()
    }

    drawBatteryPill(ctx, D, level, n ? 137 : 132)
    ctx.restore()
}

function drawBolt(ctx, cx, cy, s, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(cx + 1 * s, cy - 9 * s)
    ctx.lineTo(cx - 5 * s, cy + 1 * s)
    ctx.lineTo(cx - 0.5 * s, cy + 1 * s)
    ctx.lineTo(cx - 2 * s, cy + 9 * s)
    ctx.lineTo(cx + 5 * s, cy - 1 * s)
    ctx.lineTo(cx + 0.5 * s, cy - 1 * s)
    ctx.closePath()
    ctx.fill()
}

function charge(ctx, D, time, level, t) {
    ctx.save()
    bg(ctx)
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level))
    var full = pct >= 100
    var cx = 64, cy = 66, r = 42

    // Background ring
    ctx.strokeStyle = "#1c242b"
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()

    // Progress arc
    var start = -Math.PI / 2
    var end = start + Math.PI * 2 * (pct / 100)
    ctx.strokeStyle = full ? GREEN : YELLOW
    ctx.lineCap = "round"
    ctx.lineWidth = 6
    if (pct > 0) {
        ctx.beginPath()
        ctx.arc(cx, cy, r, start, end)
        ctx.stroke()
    }

    // Subtle animated charging pulse along the active arc
    if (!full && pct > 4) {
        var phase = ((t || 0) % 1.8) / 1.8
        var pa = start + (end - start) * phase
        ctx.fillStyle = "#ffffff"
        ctx.beginPath()
        ctx.arc(cx + Math.cos(pa) * r, cy + Math.sin(pa) * r, 3, 0, Math.PI * 2)
        ctx.fill()
    }

    drawBolt(ctx, cx, cy - 17, 1.0, full ? GREEN : YELLOW)

    ctx.fillStyle = TEXT
    ctx.font = "bold 24px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(level >= 0 ? pct + "%" : "--", cx, cy + 10)

    // Clock pill at bottom
    pill(ctx, D, 34, 126, 60, 22, 11, CARD, BORDER)
    ctx.fillStyle = TEXT
    ctx.font = "bold 12px sans-serif"
    ctx.fillText(D.clock(time), 64, 137.5)
    ctx.restore()
}

function battery(ctx, D, time, level) {
    ctx.save()
    bg(ctx)
    topTime(ctx, D.clock(time))

    // Large red battery icon
    var bx = 30, by = 48, bw = 64, bh = 34
    ctx.strokeStyle = RED
    ctx.lineWidth = 3
    D.roundRect(ctx, bx, by, bw, bh, 6)
    ctx.stroke()
    ctx.fillStyle = RED
    D.roundRect(ctx, bx + bw + 3, by + 10, 5, 14, 2)
    ctx.fill()

    var fillW = Math.max(6, Math.round((bw - 12) * Math.max(0, level) / 100))
    D.roundRect(ctx, bx + 6, by + 6, fillW, bh - 12, 3)
    ctx.fill()

    ctx.fillStyle = RED
    ctx.font = "bold 30px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(level + "%", 64, 118)
    ctx.restore()
}

function drawHandset(ctx, cx, cy, s, color) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(-0.65)
    ctx.strokeStyle = color
    ctx.lineWidth = 3.2 * s
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.arc(0, 5 * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()
    ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(-7 * s, 0.5 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(7 * s, 0.5 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
}

function drawBubble(ctx, D, cx, cy, color) {
    ctx.fillStyle = color
    D.roundRect(ctx, cx - 11, cy - 9, 22, 16, 6)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(cx - 5, cy + 6)
    ctx.lineTo(cx - 9, cy + 12)
    ctx.lineTo(cx + 1, cy + 6)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = BG
    ctx.beginPath()
    ctx.arc(cx - 5, cy - 1, 1.5, 0, Math.PI * 2)
    ctx.arc(cx, cy - 1, 1.5, 0, Math.PI * 2)
    ctx.arc(cx + 5, cy - 1, 1.5, 0, Math.PI * 2)
    ctx.fill()
}

function drawAppIcon(ctx, D, kind, app, tint, cx, cy, blink) {
    // Soft circular badge behind icon
    ctx.fillStyle = CARD
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = kind === "call" ? GREEN : kind === "missed" ? RED : tint
    ctx.lineWidth = 1.6
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke()

    if (kind === "call") {
        drawHandset(ctx, cx - 1, cy + 1, 1.0, GREEN)
        if (blink) {
            ctx.strokeStyle = TEXT
            ctx.lineWidth = 1.6
            ctx.lineCap = "round"
            ctx.beginPath(); ctx.arc(cx + 4, cy - 4, 7, -Math.PI * 0.42, -Math.PI * 0.05); ctx.stroke()
            ctx.beginPath(); ctx.arc(cx + 4, cy - 4, 11, -Math.PI * 0.42, -Math.PI * 0.05); ctx.stroke()
        }
    } else if (kind === "missed") {
        drawHandset(ctx, cx - 2, cy + 2, 0.95, RED)
        ctx.strokeStyle = TEXT
        ctx.lineWidth = 2
        ctx.lineCap = "round"
        ctx.beginPath()
        ctx.moveTo(cx + 4, cy - 10); ctx.lineTo(cx + 11, cy - 3)
        ctx.moveTo(cx + 11, cy - 10); ctx.lineTo(cx + 4, cy - 3)
        ctx.stroke()
    } else if (D.sign(app || "")) {
        D.drawSign(ctx, app, cx - 13, cy - 13, 1, tint)
    } else {
        drawBubble(ctx, D, cx, cy, tint)
    }
}

function callBig(ctx, D, time, line, blink) {
    news(ctx, D, "call", time, { rawGroup: "", rawWho: line, rawApp: "" }, 0, "", GREEN, blink, "")
}

function news(ctx, D, kind, time, lines, from, many, tint, blink, app) {
    ctx.save()
    bg(ctx)
    topTime(ctx, D.clock(time))

    var cx = many ? 56 : 64
    var cy = 54
    drawAppIcon(ctx, D, kind, app, tint, cx, cy, blink)

    if (many) {
        pill(ctx, D, cx + 16, cy - 22, many.length > 1 ? 26 : 20, 20, 10, tint, BG)
        ctx.fillStyle = "#000000"
        ctx.font = "bold 11px sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(many, cx + 16 + (many.length > 1 ? 13 : 10), cy - 11.5)
    }

    var group = lines && lines.rawGroup ? lines.rawGroup : ""
    var who = lines && lines.rawWho ? lines.rawWho : ""
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    var y = 96
    if (group) {
        ctx.fillStyle = ACCENT
        ctx.font = "bold 12px sans-serif"
        ctx.fillText(D.ellipsis(ctx, group, 114), 64, y)
        y += 18
    }
    ctx.fillStyle = TEXT
    ctx.font = "bold 15px sans-serif"
    var wrapped = D.wrapText(ctx, who, 114, group ? 2 : 3)
    var step = 18
    var startY = group ? y + (wrapped.length === 1 ? 6 : 0) : 100 + (wrapped.length === 1 ? 12 : wrapped.length === 2 ? 4 : -4)
    for (var i = 0; i < wrapped.length; i++) {
        ctx.fillText(wrapped[i], 64, startY + i * step)
    }
    ctx.restore()
}

function textPage(ctx, D, time, l, part, age, tint, app) {
    ctx.save()
    bg(ctx)

    // Compact header bar
    pill(ctx, D, 6, 5, 116, 26, 8, CARD, BORDER)
    if (D.sign(app || "")) {
        D.drawSign(ctx, app, 11, 10, 0.62, tint)
    } else {
        ctx.fillStyle = tint
        ctx.beginPath(); ctx.arc(19, 18, 5, 0, Math.PI * 2); ctx.fill()
    }
    var head = l.rawGroup ? l.rawGroup : (l.rawWho || D.clock(time))
    ctx.fillStyle = TEXT
    ctx.font = "bold 11px sans-serif"
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(D.ellipsis(ctx, head, 84), 31, 18.5)

    var topY = 38
    if (l.rawGroup && l.rawWho) {
        ctx.fillStyle = ACCENT
        ctx.font = "bold 11px sans-serif"
        ctx.fillText(D.ellipsis(ctx, l.rawWho, 112), 8, 40)
        topY = 52
    }

    var body = l.rawBody || (l.lines ? l.lines.join(" ") : "")
    var areaH = 136 - topY

    if (l.rawList && l.rawList.length > 1) {
        ctx.font = "12px sans-serif"
        var perM = l.rawGroup ? 5 : 6
        var multi = D.wrapMessages(ctx, l.rawList, 106, perM, Math.max(1, l.parts || 3))
        var mp = Math.min(part || 0, multi.pages - 1)
        ctx.textAlign = "left"
        ctx.textBaseline = "top"
        for (var mi = 0; mi < perM && mp * perM + mi < multi.lines.length; mi++) {
            var item = multi.lines[mp * perM + mi], my = topY + mi * 15
            if (item.first) {
                ctx.fillStyle = ACCENT
                D.roundRect(ctx, 7, my + 2, 3, 10, 1.5); ctx.fill()
            }
            ctx.fillStyle = TEXT
            ctx.fillText(item.text, 14, my)
        }
    } else {
        // Short message gets larger centered text
        ctx.font = "bold 16px sans-serif"
        var bigWrap = D.wrapText(ctx, body, 112, 3)
        if (body.length <= 24 && bigWrap.length <= 2) {
            ctx.fillStyle = TEXT
            ctx.textAlign = "center"
            ctx.textBaseline = "middle"
            var cy = topY + areaH / 2 - ((bigWrap.length - 1) * 11)
            for (var b = 0; b < bigWrap.length; b++) ctx.fillText(bigWrap[b], 64, cy + b * 22)
        } else {
            ctx.font = "12px sans-serif"
            var perPage = l.rawGroup ? 5 : 6
            var all = D.wrapText(ctx, body, 112, perPage * Math.max(1, l.parts || 1))
            var pages = Math.max(1, Math.ceil(all.length / perPage))
            var p = Math.min(part || 0, pages - 1)
            ctx.fillStyle = TEXT
            ctx.textAlign = "left"
            ctx.textBaseline = "top"
            var lineH = 15
            for (var i = 0; i < perPage && p * perPage + i < all.length; i++) {
                ctx.fillText(all[p * perPage + i], 8, topY + i * lineH)
            }
        }
    }

    // Footer: age and pagination
    ctx.fillStyle = MUTED
    ctx.font = "bold 10px sans-serif"
    ctx.textBaseline = "middle"
    if (l.parts > 1) {
        ctx.textAlign = "left"
        ctx.fillText(age || "", 8, 150)
        ctx.textAlign = "right"
        ctx.fillText(((part || 0) + 1) + "/" + l.parts, 120, 150)
    } else {
        ctx.textAlign = "center"
        ctx.fillText(age || "", 64, 150)
    }
    ctx.restore()
}

function drawTri(ctx, x, y, dir, s, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(x - dir * s, y - s)
    ctx.lineTo(x + dir * s, y)
    ctx.lineTo(x - dir * s, y + s)
    ctx.closePath()
    ctx.fill()
}

function music(ctx, D, time, lines, from, skip, loud, most, mode, playing) {
    ctx.save()
    bg(ctx)
    topTime(ctx, D.clock(time))

    // Transport / volume pill
    pill(ctx, D, 10, 26, 108, 28, 14, CARD, BORDER)
    if (loud >= 0 && most > 0) {
        // Speaker icon + smooth volume bar
        ctx.fillStyle = TEXT
        ctx.beginPath()
        ctx.moveTo(19, 38); ctx.lineTo(23, 38); ctx.lineTo(27, 34); ctx.lineTo(27, 46); ctx.lineTo(23, 42); ctx.lineTo(19, 42)
        ctx.closePath(); ctx.fill()
        var bw = 74, bx = 34, by = 37
        D.roundRect(ctx, bx, by, bw, 6, 3); ctx.fillStyle = DIM; ctx.fill()
        var fw = loud ? Math.max(4, Math.round(bw * loud / most)) : 0
        if (fw > 0) { D.roundRect(ctx, bx, by, fw, 6, 3); ctx.fillStyle = YELLOW; ctx.fill() }
    } else if (mode === "pause") {
        var mc = skip ? YELLOW : GREEN
        if (playing === false) {
            drawTri(ctx, 65, 40, 1, 7, mc)
        } else {
            ctx.fillStyle = mc
            D.roundRect(ctx, 56, 33, 5, 14, 1.5); ctx.fill()
            D.roundRect(ctx, 67, 33, 5, 14, 1.5); ctx.fill()
        }
    } else if (mode === "seek") {
        var pc = skip < 0 ? YELLOW : MUTED
        drawTri(ctx, 35, 40, -1, 5, pc)
        drawTri(ctx, 44, 40, -1, 5, pc)

        var nc = skip > 0 ? YELLOW : MUTED
        drawTri(ctx, 84, 40, 1, 5, nc)
        drawTri(ctx, 93, 40, 1, 5, nc)
    } else {
        // Track: Prev | Next
        var tcPrev = skip < 0 ? YELLOW : MUTED
        drawTri(ctx, 42, 40, -1, 6, tcPrev)
        ctx.fillStyle = tcPrev; ctx.fillRect(33, 34, 2.5, 12)

        var tcNext = skip > 0 ? YELLOW : MUTED
        drawTri(ctx, 86, 40, 1, 6, tcNext)
        ctx.fillStyle = tcNext; ctx.fillRect(92.5, 34, 2.5, 12)
    }

    var song = lines && lines.rawSong ? lines.rawSong : (lines && lines.song ? lines.song.join(" ") : "")
    var artist = lines && lines.rawArtist ? lines.rawArtist : (lines && lines.band ? lines.band.join(" ") : "")

    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 15px sans-serif"
    var sLines = D.wrapText(ctx, song, 114, 3)
    ctx.font = "12px sans-serif"
    var aLines = artist ? D.wrapText(ctx, artist, 114, 2) : []

    var totalH = sLines.length * 18 + (aLines.length ? 8 + aLines.length * 15 : 0)
    var y = 62 + Math.floor((92 - totalH) / 2) + 8
    ctx.fillStyle = TEXT
    ctx.font = "bold 15px sans-serif"
    for (var i = 0; i < sLines.length; i++, y += 18) ctx.fillText(sLines[i], 64, y)
    if (aLines.length) {
        y += 6
        ctx.fillStyle = ACCENT
        ctx.font = "12px sans-serif"
        for (i = 0; i < aLines.length; i++, y += 15) ctx.fillText(aLines[i], 64, y)
    }
    ctx.restore()
}

function drawCloud(ctx, cx, cy, s, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(cx - 10 * s, cy + 3 * s, 8 * s, 0, Math.PI * 2)
    ctx.arc(cx - 1 * s, cy - 3 * s, 10 * s, 0, Math.PI * 2)
    ctx.arc(cx + 10 * s, cy + 2 * s, 8 * s, 0, Math.PI * 2)
    ctx.fillRect(cx - 10 * s, cy + 2 * s, 20 * s, 9 * s)
    ctx.fill()
}

function drawSkyIcon(ctx, D, code, day, step) {
    var k = D.sky(code), i
    if (k === "clear") {
        if (!day) {
            ctx.fillStyle = "#ffe0a3"
            ctx.beginPath(); ctx.arc(64, 30, 14, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = BG
            ctx.beginPath(); ctx.arc(71, 25, 12, 0, Math.PI * 2); ctx.fill()
            return
        }
        ctx.fillStyle = YELLOW
        ctx.beginPath(); ctx.arc(64, 30, 11, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = YELLOW
        ctx.lineWidth = 2.2
        ctx.lineCap = "round"
        var rot = (step % 16) * Math.PI / 32
        for (i = 0; i < 8; i++) {
            var a = rot + i * Math.PI / 4
            ctx.beginPath()
            ctx.moveTo(64 + Math.cos(a) * 15, 30 + Math.sin(a) * 15)
            ctx.lineTo(64 + Math.cos(a) * 19, 30 + Math.sin(a) * 19)
            ctx.stroke()
        }
        return
    }
    if (k === "partly") {
        if (day) {
            ctx.fillStyle = YELLOW
            ctx.beginPath(); ctx.arc(74, 21, 10, 0, Math.PI * 2); ctx.fill()
        } else {
            ctx.fillStyle = "#ffe0a3"
            ctx.beginPath(); ctx.arc(76, 20, 9, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = BG
            ctx.beginPath(); ctx.arc(81, 17, 8, 0, Math.PI * 2); ctx.fill()
        }
        drawCloud(ctx, 59, 31, 1.0, "#eef4f8")
        return
    }
    if (k === "cloud") {
        drawCloud(ctx, 71, 24, 0.85, "#7d8c99")
        drawCloud(ctx, 58, 33, 1.0, "#e2ebf0")
        return
    }
    if (k === "fog") {
        drawCloud(ctx, 64, 22, 0.9, "#9aa8b4")
        ctx.strokeStyle = MUTED
        ctx.lineWidth = 2.2
        ctx.lineCap = "round"
        var drift = ((step % 12) - 6) * 0.6
        for (i = 0; i < 3; i++) {
            var fy = 38 + i * 5
            ctx.beginPath()
            ctx.moveTo(42 + (i % 2 ? drift : -drift), fy)
            ctx.lineTo(86 + (i % 2 ? drift : -drift), fy)
            ctx.stroke()
        }
        return
    }
    drawCloud(ctx, 64, 22, 0.95, k === "snow" ? "#e8f1f6" : "#8b9aa6")
    if (k === "storm" && step % 10 < 7) {
        drawBolt(ctx, 64, 42, 0.9, YELLOW)
    }
    if (k === "snow") {
        ctx.fillStyle = "#ffffff"
        for (i = 0; i < 5; i++) {
            var sf = (Math.floor(step / 2) + i * 3) % 8
            ctx.beginPath()
            ctx.arc(46 + i * 9 + Math.sin(sf) * 2, 37 + sf * 2, 1.8, 0, Math.PI * 2)
            ctx.fill()
        }
    } else {
        ctx.strokeStyle = BLUE
        ctx.lineWidth = 2
        ctx.lineCap = "round"
        for (i = 0; i < 4; i++) {
            if (k === "storm" && (i === 1 || i === 2)) continue
            var rf = (step + i * 3) % 6
            var rx = 47 + i * 11, ry = 36 + rf * 2.2
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 5); ctx.stroke()
        }
    }
}

function weather(ctx, D, w, step) {
    ctx.save()
    bg(ctx)
    drawSkyIcon(ctx, D, w.code, w.day, step || 0)

    // Big temperature
    ctx.fillStyle = TEXT
    ctx.font = "bold 38px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(w.now + "\u00b0", 67, 84)

    // City with optional location pin
    ctx.font = "bold 13px sans-serif"
    var city = D.ellipsis(ctx, w.city || "", w.here ? 98 : 114)
    var cw = ctx.measureText(city).width
    if (w.here && city) {
        var px = 64 - cw / 2 - 7
        ctx.fillStyle = D.CORAL
        ctx.beginPath(); ctx.arc(px, 117, 3.2, 0, Math.PI * 2); ctx.fill()
        ctx.beginPath(); ctx.moveTo(px - 2.6, 119); ctx.lineTo(px + 2.6, 119); ctx.lineTo(px, 124); ctx.closePath(); ctx.fill()
        ctx.fillStyle = BG
        ctx.beginPath(); ctx.arc(px, 117, 1.2, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = ACCENT
    ctx.textAlign = "center"
    ctx.fillText(city, w.here && city ? 68 : 64, 120)

    // High / low pill
    pill(ctx, D, 20, 134, 88, 20, 10, CARD, BORDER)
    ctx.font = "bold 11px sans-serif"
    ctx.textAlign = "right"
    ctx.fillStyle = D.CORAL
    ctx.fillText("\u2191" + w.high + "\u00b0", 60, 144.5)
    ctx.textAlign = "left"
    ctx.fillStyle = MUTED
    ctx.fillText("\u2193" + w.low + "\u00b0", 68, 144.5)
    ctx.restore()
}

function alarm(ctx, D, h, m, below, rings) {
    ctx.save()
    bg(ctx)

    // Alarm clock vector icon
    var cx = 64, cy = 32
    ctx.strokeStyle = AMBER
    ctx.lineWidth = 2.2
    ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.stroke()
    // Bell ears
    ctx.beginPath(); ctx.arc(cx - 11, cy - 11, 4.5, Math.PI * 0.7, Math.PI * 1.9); ctx.stroke()
    ctx.beginPath(); ctx.arc(cx + 11, cy - 11, 4.5, Math.PI * 1.1, Math.PI * 2.3); ctx.stroke()
    // Hands
    ctx.lineCap = "round"
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 7); ctx.moveTo(cx, cy); ctx.lineTo(cx + 5, cy + 2); ctx.stroke()

    if (rings) {
        ctx.strokeStyle = TEXT
        ctx.lineWidth = 1.8
        ctx.beginPath(); ctx.arc(cx, cy, 20, Math.PI * 0.85, Math.PI * 1.15); ctx.stroke()
        ctx.beginPath(); ctx.arc(cx, cy, 20, -Math.PI * 0.15, Math.PI * 0.15); ctx.stroke()
    }

    // Large amber time
    ctx.fillStyle = AMBER
    ctx.font = "bold 38px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.hour(h) + ":" + D.two(m), 64, 86)

    // Label pill
    var label = D.tr(below)
    pill(ctx, D, 18, 122, 92, 24, 12, rings ? AMBER : CARD, rings ? AMBER : BORDER)
    ctx.fillStyle = rings ? "#000000" : TEXT
    ctx.font = "bold 12px sans-serif"
    ctx.fillText(D.ellipsis(ctx, label, 82), 64, 134.5)
    ctx.restore()
}

function countdown(ctx, D, left) {
    ctx.save()
    bg(ctx)
    var cx = 64, cy = 66, r = 40
    ctx.strokeStyle = "#1c242b"
    ctx.lineWidth = 6
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()

    ctx.strokeStyle = YELLOW
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, Math.max(0, left / 10)))
    ctx.stroke()

    ctx.fillStyle = TEXT
    ctx.font = "bold 34px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(String(left), cx, cy + 2)

    ctx.fillStyle = ACCENT
    ctx.font = "bold 12px sans-serif"
    ctx.fillText("LIGHTS", 64, 132)
    ctx.restore()
}

function clear(ctx, D, lines, done, rest) {
    ctx.save()
    bg(ctx)
    if (done) {
        ctx.fillStyle = CARD
        ctx.beginPath(); ctx.arc(64, 62, 26, 0, Math.PI * 2); ctx.fill()
        ctx.strokeStyle = GREEN
        ctx.lineWidth = 3.5
        ctx.lineCap = "round"
        ctx.lineJoin = "round"
        ctx.beginPath()
        ctx.moveTo(52, 62); ctx.lineTo(61, 71); ctx.lineTo(77, 53)
        ctx.stroke()
        ctx.fillStyle = TEXT
        ctx.font = "bold 15px sans-serif"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(D.tr("CLEARED"), 64, 114)
        ctx.restore()
        return
    }

    ctx.fillStyle = RED
    ctx.font = "bold 14px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.tr("CLEAR?"), 64, 20)

    // Vector trash bin icon
    ctx.strokeStyle = RED
    ctx.lineWidth = 2
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.moveTo(51, 41); ctx.lineTo(77, 41)
    ctx.moveTo(59, 41); ctx.lineTo(60, 36); ctx.lineTo(68, 36); ctx.lineTo(69, 41)
    ctx.stroke()
    D.roundRect(ctx, 54, 44, 20, 22, 3); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(60, 49); ctx.lineTo(60, 61)
    ctx.moveTo(64, 49); ctx.lineTo(64, 61)
    ctx.moveTo(68, 49); ctx.lineTo(68, 61)
    ctx.stroke()

    var group = lines && lines.rawGroup ? lines.rawGroup : ""
    var who = lines && lines.rawWho ? lines.rawWho : ""
    if (group) {
        ctx.fillStyle = ACCENT
        ctx.font = "bold 11px sans-serif"
        ctx.fillText(D.ellipsis(ctx, group, 114), 64, 83)
        ctx.fillStyle = TEXT
        ctx.font = "bold 14px sans-serif"
        ctx.fillText(D.ellipsis(ctx, who, 114), 64, 100)
    } else {
        ctx.fillStyle = TEXT
        ctx.font = "bold 14px sans-serif"
        ctx.fillText(D.ellipsis(ctx, who, 114), 64, 92)
    }

    // Action pills: - YES | + NO
    pill(ctx, D, 8, 118, 52, 24, 12, "#2b1414", RED)
    ctx.fillStyle = RED
    ctx.font = "bold 11px sans-serif"
    ctx.fillText("- " + D.tr("YES"), 34, 130.5)

    pill(ctx, D, 68, 118, 52, 24, 12, CARD, BORDER)
    ctx.fillStyle = TEXT
    ctx.fillText("+ " + D.tr("NO"), 94, 130.5)

    // Shrinking countdown bar
    var r = rest === undefined ? 1 : Math.max(0, Math.min(1, rest))
    D.roundRect(ctx, 8, 150, 112, 4, 2)
    ctx.fillStyle = "#1c242b"
    ctx.fill()
    if (r > 0) {
        D.roundRect(ctx, 8, 150, Math.max(4, Math.round(112 * r)), 4, 2)
        ctx.fillStyle = MUTED
        ctx.fill()
    }
    ctx.restore()
}

theme.face = face
theme.charge = charge
theme.battery = battery
theme.callBig = callBig
theme.news = news
theme.textPage = textPage
theme.clear = clear
theme.music = music
theme.weather = weather
theme.alarm = alarm
theme.countdown = countdown

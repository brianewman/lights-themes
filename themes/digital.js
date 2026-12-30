// Lights Theme (API v1) — Digital
// Format: ES5 JavaScript (QtQuick 2.6 Canvas 2D + browser compatible, 128 x 160)

theme.api = 1
theme.id = "digital"
theme.name = "Digital"
theme.author = "Brian Newman"
theme.version = "1.0"
theme.description = "Classic seven-segment VFD / Casio digital watch aesthetic with ghost segments."

// Digital theme: classic seven-segment VFD / Casio digital watch aesthetic.
// Crisp beveled 7-segment digits with authentic dim unlit ghost segments.
// Strictly ES5 and QtQuick 2.6 Canvas 2D compatible (128 x 160).

var BG = "#000000"
var GHOST = "#090e10"
var BAR_OFF = "#131b1e"
var RULE = "#1b2528"
var VFD = "#58f0e0"
var VFD_DIM = "#226660"
var TEXT = "#e4f2f2"
var MUTED = "#769296"
var AMBER = "#ffaa22"
var RED = "#ff4438"
var GREEN = "#38e070"
var YELLOW = "#f5d030"

// Segment bitmask: A=1(top), B=2(tr), C=4(br), D=8(bot), E=16(bl), F=32(tl), G=64(mid)
var SEG = {
    "0": 63, "1": 6, "2": 91, "3": 79, "4": 102, "5": 109, "6": 125, "7": 7, "8": 127, "9": 111,
    "-": 64, " ": 0, "A": 119, "C": 57, "E": 121, "F": 113, "H": 118, "L": 56, "O": 63, "P": 115, "U": 62, "S": 109
}

function bg(ctx) {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, 128, 160)
}

function hSeg(ctx, x, y, len, t) {
    var ht = t / 2
    ctx.beginPath()
    ctx.moveTo(x + ht, y)
    ctx.lineTo(x + len - ht, y)
    ctx.lineTo(x + len, y + ht)
    ctx.lineTo(x + len - ht, y + t)
    ctx.lineTo(x + ht, y + t)
    ctx.lineTo(x, y + ht)
    ctx.closePath()
    ctx.fill()
}

function vSeg(ctx, x, y, len, t) {
    var ht = t / 2
    ctx.beginPath()
    ctx.moveTo(x + ht, y)
    ctx.lineTo(x + t, y + ht)
    ctx.lineTo(x + t, y + len - ht)
    ctx.lineTo(x + ht, y + len)
    ctx.lineTo(x, y + len - ht)
    ctx.lineTo(x, y + ht)
    ctx.closePath()
    ctx.fill()
}

function segDigit(ctx, ch, x, y, w, h, t, onColor, offColor) {
    var mask = SEG[ch] !== undefined ? SEG[ch] : 0
    var gap = t <= 2.5 ? 0.45 : Math.max(1, Math.round(t * 0.35))
    var midY = Math.round((h - t) / 2)
    var hl = w - t - gap * 2
    var vlTop = midY - gap * 2
    var vlBot = h - midY - t - gap * 2

    function draw(bit, fn) {
        ctx.fillStyle = (mask & bit) ? onColor : (offColor || GHOST)
        if ((mask & bit) || offColor !== null) fn()
    }
    draw(1,  function() { hSeg(ctx, x + t / 2 + gap, y, hl, t) })
    draw(64, function() { hSeg(ctx, x + t / 2 + gap, y + midY, hl, t) })
    draw(8,  function() { hSeg(ctx, x + t / 2 + gap, y + h - t, hl, t) })
    draw(32, function() { vSeg(ctx, x, y + t / 2 + gap, vlTop, t) })
    draw(2,  function() { vSeg(ctx, x + w - t, y + t / 2 + gap, vlTop, t) })
    draw(16, function() { vSeg(ctx, x, y + midY + t / 2 + gap, vlBot, t) })
    draw(4,  function() { vSeg(ctx, x + w - t, y + midY + t / 2 + gap, vlBot, t) })
}

function segColon(ctx, x, y, h, size, on, onColor, offColor) {
    ctx.fillStyle = on ? onColor : (offColor || GHOST)
    var s = size, r = s / 2
    ctx.fillRect(x - r, y + h * 0.3 - r, s, s)
    ctx.fillRect(x - r, y + h * 0.7 - r, s, s)
}

function segClock(ctx, hh, mm, y, dw, dh, dt, colon, onColor, offColor) {
    var gap = Math.max(3, Math.round(dt * 1.1))
    var cg = Math.max(7, Math.round(dt * 2.2))
    var total = dw * 4 + gap * 2 + cg
    var x = Math.round((128 - total) / 2)
    var h0 = hh.length < 2 ? " " : hh.charAt(0)
    var h1 = hh.length < 2 ? hh.charAt(0) : hh.charAt(1)
    segDigit(ctx, h0, x, y, dw, dh, dt, onColor, offColor)
    segDigit(ctx, h1, x + dw + gap, y, dw, dh, dt, onColor, offColor)
    segColon(ctx, x + dw * 2 + gap + cg / 2, y, dh, Math.max(3, dt), colon, onColor, offColor)
    segDigit(ctx, mm.charAt(0), x + dw * 2 + gap + cg, y, dw, dh, dt, onColor, offColor)
    segDigit(ctx, mm.charAt(1), x + dw * 3 + gap * 2 + cg, y, dw, dh, dt, onColor, offColor)
}

function smallClock(ctx, D, time, y, color) {
    var hh = D.hour(time.getHours()), mm = D.two(time.getMinutes())
    segClock(ctx, hh, mm, y, 8, 14, 2, true, color || VFD, GHOST)
}

function segNumber(ctx, str, cx, y, dw, dh, dt, onColor, offColor) {
    var gap = Math.max(3, Math.round(dt))
    var total = str.length * dw + (str.length - 1) * gap
    var x = Math.round(cx - total / 2)
    for (var i = 0; i < str.length; i++) {
        segDigit(ctx, str.charAt(i), x + i * (dw + gap), y, dw, dh, dt, onColor, offColor)
    }
    return x + total
}

function lcdDivider(ctx, y) {
    ctx.fillStyle = RULE
    ctx.fillRect(6, y, 116, 1)
}

function drawSignal(ctx, D, n) {
    if (!n) return
    if (n.mobile === "plane") {
        ctx.fillStyle = TEXT
        ctx.font = "bold 9px monospace"
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText("FLIGHT", 7, 13)
    } else if (n.mobile === "none") {
        ctx.fillStyle = RED
        ctx.font = "bold 9px monospace"
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText(D.tr("NO SIM"), 7, 13)
    } else if (n.mobile === "bars") {
        for (var i = 0; i < 5; i++) {
            var bh = 3 + i * 2
            ctx.fillStyle = i < n.bars ? VFD : BAR_OFF
            ctx.fillRect(7 + i * 4.5, 18 - bh, 3.2, bh)
        }
        if (n.kind) {
            ctx.strokeStyle = VFD_DIM
            ctx.lineWidth = 1
            ctx.strokeRect(32.5, 6.5, 24, 12)
            ctx.fillStyle = VFD
            ctx.font = "bold 8px monospace"
            ctx.textAlign = "center"
            ctx.textBaseline = "middle"
            ctx.fillText(n.kind, 44.5, 13)
        }
    }
    if (n.wifi > 0) {
        // Segmented Wi-Fi wedges
        for (var w = 0; w < 3; w++) {
            ctx.fillStyle = w < n.wifi ? VFD : BAR_OFF
            var ww = 4 + w * 4
            ctx.fillRect(114 - ww / 2, 16 - w * 4, ww, 2.5)
        }
    }
}

function face(ctx, D, time, level, colon, n) {
    ctx.save()
    bg(ctx)
    if (n) {
        drawSignal(ctx, D, n)
        lcdDivider(ctx, 24)
    }

    // Weekday + Date LCD badge
    ctx.fillStyle = MUTED
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.day(time), 64, n ? 38 : 30)

    // Large 7-segment clock with ghost 88:88
    var hh = D.hour(time.getHours()), mm = D.two(time.getMinutes())
    segClock(ctx, hh, mm, n ? 56 : 50, 24, 48, 4.5, colon, VFD, GHOST)

    lcdDivider(ctx, 119)

    // Bottom segmented battery meter + small 7-seg %
    if (level >= 0) {
        var low = level <= 15
        var col = low ? RED : VFD
        var cells = 10, on = Math.round(level / 100 * cells)
        for (var i = 0; i < cells; i++) {
            ctx.fillStyle = i < on ? col : BAR_OFF
            ctx.fillRect(8 + i * 7, 132, 5, 12)
        }
        var ps = String(level)
        segNumber(ctx, ps, 100, 131, 8, 14, 2, col, GHOST)
        ctx.fillStyle = col
        ctx.font = "bold 10px monospace"
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText("%", 116, 139)
    }
    ctx.restore()
}

function charge(ctx, D, time, level, t) {
    ctx.save()
    bg(ctx)
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level))
    var full = pct >= 100
    var col = full ? GREEN : AMBER

    // Segmented vertical battery shell on the left
    ctx.strokeStyle = col
    ctx.lineWidth = 2
    ctx.strokeRect(11, 20, 32, 86)
    ctx.fillStyle = col
    ctx.fillRect(20, 14, 14, 6)

    var segs = 10, filled = Math.round(pct / 100 * segs)
    var pulse = Math.floor(((t || 0) * 6) % Math.max(1, filled + 2))
    for (var i = 0; i < segs; i++) {
        var sy = 97 - i * 8
        if (i < filled) ctx.fillStyle = !full && i === pulse ? "#ffffff" : col
        else if (!full && i === filled && ((t || 0) % 1.0) < 0.5) ctx.fillStyle = YELLOW
        else ctx.fillStyle = BAR_OFF
        ctx.fillRect(15, sy, 24, 5.5)
    }

    // Large 7-segment percentage on the right
    var ps = level >= 0 ? String(pct) : "--"
    var dw = ps.length > 2 ? 17 : 22
    segNumber(ctx, ps, 88, 36, dw, 44, 4, col, GHOST)
    ctx.fillStyle = MUTED
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(full ? "FULL" : "CHG %", 88, 95)

    lcdDivider(ctx, 118)
    smallClock(ctx, D, time, 132, TEXT)
    ctx.restore()
}

function battery(ctx, D, time, level) {
    ctx.save()
    bg(ctx)
    smallClock(ctx, D, time, 10, MUTED)
    lcdDivider(ctx, 30)

    // Segmented red battery outline
    ctx.strokeStyle = RED
    ctx.lineWidth = 2.5
    ctx.strokeRect(26, 44, 70, 34)
    ctx.fillStyle = RED
    ctx.fillRect(96, 54, 6, 14)
    for (var i = 0; i < 6; i++) {
        ctx.fillStyle = i < Math.max(1, Math.round(level / 100 * 6)) ? RED : BAR_OFF
        ctx.fillRect(32 + i * 10, 50, 7, 22)
    }

    segNumber(ctx, String(level), 58, 98, 22, 40, 4, RED, GHOST)
    ctx.fillStyle = RED
    ctx.font = "bold 16px monospace"
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText("%", 94, 128)
    ctx.restore()
}

function callBig(ctx, D, time, line, blink) {
    news(ctx, D, "call", time, { rawGroup: "", rawWho: line, rawApp: "" }, 0, "", GREEN, blink, "")
}

function news(ctx, D, kind, time, lines, from, many, tint, blink, app) {
    ctx.save()
    bg(ctx)
    smallClock(ctx, D, time, 8, VFD)
    lcdDivider(ctx, 28)

    var accent = kind === "call" ? GREEN : kind === "missed" ? RED : (tint || VFD)
    var ix = many ? 40 : 64
    var iy = 56

    // Watch-style indicator box
    ctx.strokeStyle = accent
    ctx.lineWidth = 1.5
    ctx.strokeRect(ix - 18, iy - 18, 36, 36)
    if (kind === "call") {
        ctx.fillStyle = blink ? GREEN : GHOST
        ctx.font = "bold 11px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("CALL", ix, iy - 5)
        ctx.fillStyle = blink ? TEXT : VFD_DIM
        ctx.fillText(blink ? ")))" : " ) ", ix, iy + 8)
    } else if (kind === "missed") {
        ctx.strokeStyle = RED
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(ix - 9, iy - 9); ctx.lineTo(ix + 9, iy + 9)
        ctx.moveTo(ix + 9, iy - 9); ctx.lineTo(ix - 9, iy + 9)
        ctx.stroke()
    } else if (D.sign(app || "")) {
        D.drawSign(ctx, app, ix - 13, iy - 13, 1, tint)
    } else {
        ctx.fillStyle = accent
        ctx.fillRect(ix - 10, iy - 7, 20, 13)
        ctx.fillRect(ix - 6, iy + 6, 5, 4)
        ctx.fillStyle = BG
        ctx.fillRect(ix - 7, iy - 2, 3, 3); ctx.fillRect(ix - 1.5, iy - 2, 3, 3); ctx.fillRect(ix + 4, iy - 2, 3, 3)
    }

    if (many) {
        segNumber(ctx, many.length < 2 ? "0" + many : many, 92, 42, 14, 28, 3, TEXT, GHOST)
    }

    lcdDivider(ctx, 84)

    var group = lines && lines.rawGroup ? lines.rawGroup.toUpperCase() : ""
    var who = lines && lines.rawWho ? lines.rawWho.toUpperCase() : ""
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    var y = 100
    if (group) {
        ctx.fillStyle = VFD
        ctx.font = "bold 10px monospace"
        ctx.fillText(D.ellipsis(ctx, group, 114), 64, y)
        y += 18
    }
    ctx.fillStyle = TEXT
    ctx.font = "bold 14px monospace"
    var wrapped = D.wrapText(ctx, who, 114, group ? 2 : 3)
    var sy = group ? y + 4 : 106 + (wrapped.length === 1 ? 12 : 0)
    for (var i = 0; i < wrapped.length; i++) ctx.fillText(wrapped[i], 64, sy + i * 17)
    ctx.restore()
}

function textPage(ctx, D, time, l, part, age, tint, app) {
    ctx.save()
    bg(ctx)
    // Header: app color strip + sender + clock
    ctx.fillStyle = tint || VFD
    ctx.fillRect(6, 7, 4, 16)
    var head = (l.rawGroup || l.rawWho || "").toUpperCase()
    ctx.fillStyle = VFD
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillText(D.ellipsis(ctx, head, 72), 14, 15)
    ctx.fillStyle = MUTED
    ctx.font = "bold 10px monospace"
    ctx.textAlign = "right"
    ctx.fillText(D.clock(time), 122, 15)
    lcdDivider(ctx, 27)

    var topY = 33
    if (l.rawGroup && l.rawWho) {
        ctx.fillStyle = TEXT
        ctx.font = "bold 10px monospace"
        ctx.textAlign = "left"
        ctx.textBaseline = "top"
        ctx.fillText(D.ellipsis(ctx, l.rawWho.toUpperCase(), 114), 6, 32)
        topY = 47
    }

    var body = l.rawBody || (l.lines ? l.lines.join(" ") : "")
    ctx.font = "11px monospace"
    var perPage = l.rawGroup ? 5 : 6
    ctx.textAlign = "left"
    ctx.textBaseline = "top"
    if (l.rawList && l.rawList.length > 1) {
        var multi = D.wrapMessages(ctx, l.rawList, 106, perPage, Math.max(1, l.parts || 3))
        var mp = Math.min(part || 0, multi.pages - 1)
        for (var mi = 0; mi < perPage && mp * perPage + mi < multi.lines.length; mi++) {
            var item = multi.lines[mp * perPage + mi], my = topY + mi * 15
            if (item.first) { ctx.fillStyle = VFD; ctx.fillRect(6, my + 2, 3, 9) }
            ctx.fillStyle = TEXT
            ctx.fillText(item.text, 13, my)
        }
    } else {
        var all = D.wrapText(ctx, body, 114, perPage * Math.max(1, l.parts || 1))
        var pages = Math.max(1, Math.ceil(all.length / perPage))
        var p = Math.min(part || 0, pages - 1)
        ctx.fillStyle = TEXT
        for (var i = 0; i < perPage && p * perPage + i < all.length; i++) {
            ctx.fillText(all[p * perPage + i], 6, topY + i * 15)
        }
    }

    lcdDivider(ctx, 139)
    ctx.font = "bold 9px monospace"
    ctx.fillStyle = MUTED
    ctx.textBaseline = "middle"
    if (l.parts > 1) {
        ctx.textAlign = "left"
        ctx.fillText((age || "").toUpperCase(), 6, 150)
        ctx.textAlign = "right"
        ctx.fillStyle = VFD
        ctx.fillText(((part || 0) + 1) + "/" + l.parts, 122, 150)
    } else {
        ctx.textAlign = "center"
        ctx.fillText((age || "").toUpperCase(), 64, 150)
    }
    ctx.restore()
}

function music(ctx, D, time, lines, from, skip, loud, most, mode, playing) {
    ctx.save()
    bg(ctx)
    smallClock(ctx, D, time, 8, VFD)
    lcdDivider(ctx, 28)

    if (loud >= 0 && most > 0) {
        // Stereo-deck LED VU volume meter (green -> yellow -> red)
        var segs = 14, lit = loud ? Math.max(1, Math.round(loud / most * segs)) : 0
        for (var i = 0; i < segs; i++) {
            var col = i >= 11 ? RED : i >= 8 ? YELLOW : GREEN
            ctx.fillStyle = i < lit ? col : BAR_OFF
            ctx.fillRect(8 + i * 8, 38, 6, 14)
        }
    } else if (mode === "pause") {
        var mc = skip ? AMBER : GREEN
        ctx.strokeStyle = mc
        ctx.strokeRect(32.5, 35.5, 63, 18)
        ctx.fillStyle = mc
        ctx.font = "bold 12px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(playing === false ? "PLAY" : "PAUSE", 64, 45)
    } else {
        var isSeek = mode === "seek"
        ctx.font = "bold 12px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.strokeStyle = skip < 0 ? AMBER : RULE
        ctx.strokeRect(10.5, 35.5, 32, 18)
        ctx.fillStyle = skip < 0 ? AMBER : TEXT
        ctx.fillText(isSeek ? "<<" : "|<", 26.5, 45)

        ctx.fillStyle = MUTED
        ctx.font = "bold 9px monospace"
        ctx.fillText(isSeek ? "SEEK" : "TRK", 64, 45)

        ctx.font = "bold 12px monospace"
        ctx.strokeStyle = skip > 0 ? AMBER : RULE
        ctx.strokeRect(85.5, 35.5, 32, 18)
        ctx.fillStyle = skip > 0 ? AMBER : TEXT
        ctx.fillText(isSeek ? ">>" : ">|", 101.5, 45)
    }

    lcdDivider(ctx, 61)

    var song = (lines && lines.rawSong ? lines.rawSong : (lines && lines.song ? lines.song.join(" ") : "")).toUpperCase()
    var artist = (lines && lines.rawArtist ? lines.rawArtist : (lines && lines.band ? lines.band.join(" ") : "")).toUpperCase()

    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 13px monospace"
    var sLines = D.wrapText(ctx, song, 114, 3)
    var aLines = artist ? D.wrapText(ctx, artist, 114, 2) : []
    var totalH = sLines.length * 17 + (aLines.length ? 8 + aLines.length * 14 : 0)
    var y = 68 + Math.floor((84 - totalH) / 2) + 8
    ctx.fillStyle = TEXT
    for (var s = 0; s < sLines.length; s++, y += 17) ctx.fillText(sLines[s], 64, y)
    if (aLines.length) {
        y += 6
        ctx.fillStyle = VFD
        ctx.font = "bold 11px monospace"
        for (s = 0; s < aLines.length; s++, y += 14) ctx.fillText(aLines[s], 64, y)
    }
    ctx.restore()
}

function weather(ctx, D, w, step) {
    ctx.save()
    bg(ctx)
    var k = D.sky(w.code)

    // Geometric LCD sky indicator at top
    ctx.save()
    var cx = 64, cy = 24
    if (k === "clear") {
        if (w.day) {
            ctx.fillStyle = YELLOW
            ctx.fillRect(cx - 7, cy - 7, 14, 14)
            var s = (step || 0) % 4 < 2 ? 12 : 14
            ctx.fillRect(cx - 1.5, cy - s, 3, 4); ctx.fillRect(cx - 1.5, cy + s - 4, 3, 4)
            ctx.fillRect(cx - s, cy - 1.5, 4, 3); ctx.fillRect(cx + s - 4, cy - 1.5, 4, 3)
        } else {
            ctx.strokeStyle = "#ffe0a3"
            ctx.lineWidth = 3
            ctx.beginPath(); ctx.arc(cx, cy, 10, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke()
        }
    } else {
        ctx.fillStyle = k === "snow" || k === "partly" ? TEXT : MUTED
        ctx.fillRect(cx - 16, cy - 4, 32, 11)
        ctx.fillRect(cx - 10, cy - 10, 18, 8)
        if (k === "partly" && w.day) { ctx.fillStyle = YELLOW; ctx.fillRect(cx + 8, cy - 14, 9, 9) }
        if (k === "rain" || k === "storm" || k === "snow") {
            ctx.fillStyle = k === "snow" ? TEXT : VFD
            for (var i = 0; i < 4; i++) {
                var off = ((step || 0) + i * 2) % 5
                ctx.fillRect(cx - 12 + i * 8, cy + 10 + off * 2, 2.5, k === "snow" ? 2.5 : 5)
            }
            if (k === "storm" && (step || 0) % 6 < 4) {
                ctx.fillStyle = YELLOW
                ctx.fillRect(cx - 2, cy + 8, 5, 5); ctx.fillRect(cx - 4, cy + 13, 5, 5)
            }
        }
    }
    ctx.restore()

    // Large 7-segment temperature
    var v = String(Math.abs(w.now))
    var str = (w.now < 0 ? "-" : "") + v
    var rightX = segNumber(ctx, str, 59, 50, 22, 42, 4, TEXT, GHOST)
    // Degree box
    ctx.strokeStyle = VFD
    ctx.lineWidth = 2.5
    ctx.strokeRect(rightX + 5, 52, 7, 7)

    // City readout
    ctx.fillStyle = VFD
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.ellipsis(ctx, (w.here ? "\u25c6 " : "") + (w.city || "").toUpperCase(), 116), 64, 112)

    lcdDivider(ctx, 125)

    // High / Low
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "left"
    ctx.fillStyle = AMBER
    ctx.fillText("\u2191" + w.high + "\u00b0", 16, 142)
    ctx.textAlign = "right"
    ctx.fillStyle = MUTED
    ctx.fillText("\u2193" + w.low + "\u00b0", 112, 142)
    ctx.restore()
}

function alarm(ctx, D, h, m, below, rings) {
    ctx.save()
    bg(ctx)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 11px monospace"
    ctx.fillStyle = rings ? RED : AMBER
    ctx.fillText(rings ? "<<< ALARM >>>" : "ALARM SET", 64, 24)
    lcdDivider(ctx, 38)

    segClock(ctx, D.hour(h), D.two(m), 54, 24, 48, 4.5, true, AMBER, GHOST)

    lcdDivider(ctx, 116)
    ctx.strokeStyle = rings ? AMBER : RULE
    ctx.strokeRect(14.5, 125.5, 99, 22)
    ctx.fillStyle = rings ? AMBER : TEXT
    ctx.font = "bold 11px monospace"
    ctx.fillText(D.ellipsis(ctx, D.tr(below).toUpperCase(), 90), 64, 137)
    ctx.restore()
}

function countdown(ctx, D, left) {
    ctx.save()
    bg(ctx)
    var s = left < 10 ? "0" + left : String(left)
    segNumber(ctx, s, 64, 34, 28, 54, 5, AMBER, GHOST)
    for (var i = 0; i < 10; i++) {
        ctx.fillStyle = i < left ? YELLOW : BAR_OFF
        ctx.fillRect(9 + i * 11, 106, 8, 12)
    }
    ctx.fillStyle = VFD
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText("LIGHTS", 64, 138)
    ctx.restore()
}

function clear(ctx, D, lines, done, rest) {
    ctx.save()
    bg(ctx)
    if (done) {
        ctx.strokeStyle = GREEN
        ctx.lineWidth = 3.5
        ctx.beginPath()
        ctx.moveTo(46, 66); ctx.lineTo(58, 78); ctx.lineTo(82, 50)
        ctx.stroke()
        ctx.fillStyle = GREEN
        ctx.font = "bold 14px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(D.tr("CLEARED").toUpperCase(), 64, 112)
        ctx.restore()
        return
    }

    ctx.fillStyle = RED
    ctx.font = "bold 14px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.tr("CLEAR?").toUpperCase(), 64, 20)
    lcdDivider(ctx, 34)

    var group = lines && lines.rawGroup ? lines.rawGroup.toUpperCase() : ""
    var who = lines && lines.rawWho ? lines.rawWho.toUpperCase() : ""
    if (group) {
        ctx.fillStyle = VFD
        ctx.font = "bold 10px monospace"
        ctx.fillText(D.ellipsis(ctx, group, 114), 64, 56)
    }
    ctx.fillStyle = TEXT
    ctx.font = "bold 14px monospace"
    ctx.fillText(D.ellipsis(ctx, who, 114), 64, group ? 78 : 70)

    lcdDivider(ctx, 102)
    ctx.strokeStyle = RED
    ctx.strokeRect(8.5, 112.5, 50, 22)
    ctx.fillStyle = RED
    ctx.font = "bold 10px monospace"
    ctx.fillText("- " + D.tr("YES").toUpperCase(), 33.5, 124)

    ctx.strokeStyle = RULE
    ctx.strokeRect(69.5, 112.5, 50, 22)
    ctx.fillStyle = TEXT
    ctx.fillText("+ " + D.tr("NO").toUpperCase(), 94.5, 124)

    var r = rest === undefined ? 1 : Math.max(0, Math.min(1, rest))
    var segs = 14, lit = Math.ceil(r * segs)
    for (var i = 0; i < segs; i++) {
        ctx.fillStyle = i < lit ? RED : BAR_OFF
        ctx.fillRect(8 + i * 8, 146, 6, 6)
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

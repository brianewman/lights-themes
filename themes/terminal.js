// Lights Theme (API v1) — Terminal
// Format: ES5 JavaScript (QtQuick 2.6 Canvas 2D + browser compatible, 128 x 160)

theme.api = 1
theme.id = "terminal"
theme.name = "Terminal"
theme.author = "Brian Newman"
theme.version = "1.0"
theme.description = "Retro green-phosphor CRT HUD with scanlines, prompts, and block bars."

// Terminal theme: retro Commodore / CRT phosphor HUD aesthetic.
// Deep green-black CRT tube, subtle scanlines, crisp monospace prompts and ASCII bars.
// Strictly ES5 and QtQuick 2.6 Canvas 2D compatible (128 x 160).

var BG = "#030905"
var FRAME = "#1b4d2a"
var GRID = "#0d2614"
var PHOS = "#39ff6a"
var BRIGHT = "#c8ffd4"
var DIM = "#1f6132"
var CYAN = "#48e5f0"
var AMBER = "#ffb833"
var RED = "#ff4c4c"

function crtBg(ctx) {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, 128, 160)
    // Subtle phosphor frame
    ctx.strokeStyle = FRAME
    ctx.lineWidth = 1
    ctx.strokeRect(2.5, 2.5, 123, 155)
    // Corner ticks
    ctx.fillStyle = PHOS
    ctx.fillRect(2, 2, 5, 1); ctx.fillRect(2, 2, 1, 5)
    ctx.fillRect(121, 2, 5, 1); ctx.fillRect(125, 2, 1, 5)
    ctx.fillRect(2, 157, 5, 1); ctx.fillRect(2, 153, 1, 5)
    ctx.fillRect(121, 157, 5, 1); ctx.fillRect(125, 153, 1, 5)
}

function scanlines(ctx) {
    ctx.fillStyle = "rgba(0,0,0,0.28)"
    for (var y = 0; y < 160; y += 2) ctx.fillRect(0, y, 128, 1)
}

function headerBar(ctx, leftText, rightText, color) {
    ctx.fillStyle = "#0a1f10"
    ctx.fillRect(3, 3, 122, 18)
    ctx.fillStyle = FRAME
    ctx.fillRect(3, 21, 122, 1)
    ctx.font = "bold 10px monospace"
    ctx.textBaseline = "middle"
    ctx.fillStyle = color || PHOS
    ctx.textAlign = "left"
    ctx.fillText(leftText, 7, 12.5)
    if (rightText) {
        ctx.textAlign = "right"
        ctx.fillStyle = CYAN
        ctx.fillText(rightText, 121, 12.5)
    }
}

function blockBar(ctx, x, y, w, h, cells, lit, color) {
    var gap = 2, cw = Math.floor((w - (cells - 1) * gap) / cells)
    for (var i = 0; i < cells; i++) {
        ctx.fillStyle = i < lit ? color : GRID
        ctx.fillRect(x + i * (cw + gap), y, cw, h)
    }
}

function face(ctx, D, time, level, colon, n) {
    ctx.save()
    crtBg(ctx)

    // Top status bar
    if (n) {
        var left = ""
        if (n.mobile === "plane") left = "FLT MODE"
        else if (n.mobile === "none") left = D.tr("NO SIM")
        else if (n.mobile === "bars") {
            left = (n.kind || "NET") + " "
        }
        var right = n.wifi > 0 ? "WF:" + n.wifi + "/3" : ""
        headerBar(ctx, left || "SYS READY", right, PHOS)
        if (n.mobile === "bars") {
            var bx = left.length * 6 + 8
            for (var b = 0; b < 5; b++) {
                ctx.fillStyle = b < n.bars ? PHOS : DIM
                var bh = 3 + b * 2
                ctx.fillRect(bx + b * 4, 17 - bh, 3, bh)
            }
        }
    } else {
        headerBar(ctx, "CB-8020", "OK", PHOS)
    }

    // Prompt + Date
    ctx.font = "bold 11px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = CYAN
    ctx.fillText("> " + D.day(time) + " <", 64, 42)

    // Big phosphor time with subtle double-pass glow
    var hh = D.hour(time.getHours()), mm = D.two(time.getMinutes())
    var sep = colon ? ":" : " "
    var ts = hh + sep + mm
    ctx.font = "bold 34px monospace"
    ctx.fillStyle = "rgba(57,255,106,0.22)"
    ctx.fillText(ts, 65, 81)
    ctx.fillStyle = BRIGHT
    ctx.fillText(ts, 64, 80)

    // Horizontal rule
    ctx.fillStyle = FRAME
    ctx.fillRect(10, 112, 108, 1)

    // Battery block gauge
    if (level >= 0) {
        var low = level <= 15
        var bcol = low ? RED : PHOS
        ctx.font = "bold 10px monospace"
        ctx.fillStyle = bcol
        ctx.textAlign = "left"
        ctx.fillText("PWR", 10, 128)
        ctx.textAlign = "right"
        ctx.fillText(level + "%", 118, 128)
        blockBar(ctx, 10, 138, 108, 9, 12, Math.round(level / 100 * 12), bcol)
    }

    scanlines(ctx)
    ctx.restore()
}

function charge(ctx, D, time, level, t) {
    ctx.save()
    crtBg(ctx)
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level))
    var full = pct >= 100
    headerBar(ctx, "> PWR_CHG", D.clock(time), full ? PHOS : AMBER)

    // Big percentage
    ctx.font = "bold 34px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = full ? BRIGHT : AMBER
    ctx.fillText(level >= 0 ? pct + "%" : "--%", 64, 62)

    // Segmented CRT bar with animated sweep
    var cells = 12, filled = Math.round(pct / 100 * cells)
    var pulse = Math.floor(((t || 0) * 6) % Math.max(1, filled + 2))
    var x = 10, y = 92, w = 108, h = 22, gap = 2
    var cw = Math.floor((w - (cells - 1) * gap) / cells)
    ctx.strokeStyle = FRAME
    ctx.strokeRect(x - 2.5, y - 2.5, w + 5, h + 5)
    for (var i = 0; i < cells; i++) {
        if (i < filled) ctx.fillStyle = !full && i === pulse ? BRIGHT : (full ? PHOS : AMBER)
        else if (!full && i === filled && ((t || 0) % 1.0) < 0.5) ctx.fillStyle = AMBER
        else ctx.fillStyle = GRID
        ctx.fillRect(x + i * (cw + gap), y, cw, h)
    }

    ctx.font = "bold 11px monospace"
    ctx.fillStyle = full ? PHOS : CYAN
    ctx.fillText(full ? "[ CHARGED ]" : "[ CHARGING... ]", 64, 136)

    scanlines(ctx)
    ctx.restore()
}

function battery(ctx, D, time, level) {
    ctx.save()
    crtBg(ctx)
    headerBar(ctx, "! PWR_LOW", D.clock(time), RED)

    ctx.strokeStyle = RED
    ctx.lineWidth = 1.5
    ctx.strokeRect(14.5, 42.5, 99, 32)
    ctx.font = "bold 12px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = RED
    ctx.fillText("LOW BATTERY", 64, 58.5)

    ctx.font = "bold 34px monospace"
    ctx.fillStyle = "#ff8080"
    ctx.fillText(level + "%", 64, 108)

    blockBar(ctx, 12, 134, 104, 10, 10, Math.max(1, Math.round(level / 10)), RED)
    scanlines(ctx)
    ctx.restore()
}

function callBig(ctx, D, time, line, blink) {
    news(ctx, D, "call", time, { rawGroup: "", rawWho: line, rawApp: "" }, 0, "", PHOS, blink, "")
}

function news(ctx, D, kind, time, lines, from, many, tint, blink, app) {
    ctx.save()
    crtBg(ctx)
    var tag = kind === "call" ? "> IN_CALL" : kind === "missed" ? "! MISSED" : "> MSG" + (many ? " [" + many + "]" : "")
    var col = kind === "call" ? PHOS : kind === "missed" ? RED : PHOS
    headerBar(ctx, tag, D.clock(time), col)

    // Framed icon / status box
    ctx.strokeStyle = kind === "missed" ? RED : FRAME
    ctx.lineWidth = 1
    ctx.strokeRect(38.5, 30.5, 51, 38)
    if (kind === "call") {
        ctx.fillStyle = blink ? PHOS : DIM
        ctx.font = "bold 11px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(blink ? "(( * ))" : " ( * ) ", 64, 43)
        ctx.fillStyle = BRIGHT
        ctx.fillText("RING", 64, 58)
    } else if (kind === "missed") {
        ctx.fillStyle = RED
        ctx.font = "bold 18px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("[X]", 64, 50)
    } else if (D.sign(app || "")) {
        D.drawSign(ctx, app, 51, 36, 1, tint)
    } else {
        ctx.fillStyle = tint || PHOS
        ctx.font = "bold 15px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText("[>_]", 64, 50)
    }

    var group = lines && lines.rawGroup ? lines.rawGroup.toUpperCase() : ""
    var who = lines && lines.rawWho ? lines.rawWho.toUpperCase() : ""
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    var y = 86
    if (group) {
        ctx.fillStyle = CYAN
        ctx.font = "bold 10px monospace"
        ctx.fillText("[" + D.ellipsis(ctx, group, 102) + "]", 64, y)
        y += 18
    }
    ctx.fillStyle = BRIGHT
    ctx.font = "bold 13px monospace"
    var wrapped = D.wrapText(ctx, who, 112, group ? 2 : 3)
    var sy = group ? y + 4 : 96 + (wrapped.length === 1 ? 10 : 0)
    for (var i = 0; i < wrapped.length; i++) {
        ctx.fillText(wrapped[i], 64, sy + i * 17)
    }

    scanlines(ctx)
    ctx.restore()
}

function textPage(ctx, D, time, l, part, age, tint, app) {
    ctx.save()
    crtBg(ctx)
    var head = (l.rawGroup || l.rawWho || D.clock(time)).toUpperCase()
    headerBar(ctx, "> " + D.ellipsis(ctx, head, 78), D.clock(time), PHOS)

    var topY = 28
    if (l.rawGroup && l.rawWho) {
        ctx.fillStyle = CYAN
        ctx.font = "bold 10px monospace"
        ctx.textAlign = "left"
        ctx.textBaseline = "top"
        ctx.fillText("@" + D.ellipsis(ctx, l.rawWho.toUpperCase(), 106), 7, 27)
        topY = 42
    }

    var body = l.rawBody || (l.lines ? l.lines.join(" ") : "")
    ctx.font = "11px monospace"
    var perPage = l.rawGroup ? 6 : 7
    ctx.textAlign = "left"
    ctx.textBaseline = "top"
    if (l.rawList && l.rawList.length > 1) {
        var multi = D.wrapMessages(ctx, l.rawList, 104, perPage, Math.max(1, l.parts || 3))
        var mp = Math.min(part || 0, multi.pages - 1)
        for (var mi = 0; mi < perPage && mp * perPage + mi < multi.lines.length; mi++) {
            var item = multi.lines[mp * perPage + mi], my = topY + mi * 14
            if (item.first) { ctx.fillStyle = CYAN; ctx.fillText(">", 6, my) }
            ctx.fillStyle = BRIGHT
            ctx.fillText(item.text, 15, my)
        }
    } else {
        var all = D.wrapText(ctx, body, 112, perPage * Math.max(1, l.parts || 1))
        var pages = Math.max(1, Math.ceil(all.length / perPage))
        var p = Math.min(part || 0, pages - 1)
        ctx.fillStyle = BRIGHT
        for (var i = 0; i < perPage && p * perPage + i < all.length; i++) {
            ctx.fillText(all[p * perPage + i], 7, topY + i * 14)
        }
    }

    // Bottom status bar
    ctx.fillStyle = FRAME
    ctx.fillRect(3, 139, 122, 1)
    ctx.font = "bold 9px monospace"
    ctx.fillStyle = CYAN
    ctx.textBaseline = "middle"
    if (l.parts > 1) {
        ctx.textAlign = "left"
        ctx.fillText(age || "", 7, 149)
        ctx.textAlign = "right"
        ctx.fillText("PG " + ((part || 0) + 1) + "/" + l.parts, 121, 149)
    } else {
        ctx.textAlign = "center"
        ctx.fillText(age || "", 64, 149)
    }
    scanlines(ctx)
    ctx.restore()
}

function music(ctx, D, time, lines, from, skip, loud, most, mode, playing) {
    ctx.save()
    crtBg(ctx)
    headerBar(ctx, "> AUDIO", D.clock(time), PHOS)

    // Transport or Volume bar
    if (loud >= 0 && most > 0) {
        ctx.font = "bold 10px monospace"
        ctx.fillStyle = AMBER
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText("VOL", 8, 36)
        blockBar(ctx, 32, 31, 86, 10, 12, loud ? Math.max(1, Math.round(loud / most * 12)) : 0, AMBER)
    } else if (mode === "pause") {
        ctx.font = "bold 12px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillStyle = skip ? AMBER : PHOS
        ctx.fillText(playing === false ? "[ > PLAY ]" : "[ || PAUSE ]", 64, 36)
    } else if (mode === "seek") {
        ctx.font = "bold 12px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillStyle = skip < 0 ? AMBER : CYAN
        ctx.fillText("[<<]", 26, 36)
        ctx.fillStyle = DIM
        ctx.font = "bold 10px monospace"
        ctx.fillText("SEEK", 64, 36)
        ctx.font = "bold 12px monospace"
        ctx.fillStyle = skip > 0 ? AMBER : CYAN
        ctx.fillText("[>>]", 102, 36)
    } else {
        ctx.font = "bold 12px monospace"
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillStyle = skip < 0 ? AMBER : PHOS
        ctx.fillText("[|<]", 26, 36)
        ctx.fillStyle = DIM
        ctx.font = "bold 10px monospace"
        ctx.fillText("TRK", 64, 36)
        ctx.font = "bold 12px monospace"
        ctx.fillStyle = skip > 0 ? AMBER : PHOS
        ctx.fillText("[>|]", 102, 36)
    }

    ctx.fillStyle = FRAME
    ctx.fillRect(8, 50, 112, 1)

    var song = (lines && lines.rawSong ? lines.rawSong : (lines && lines.song ? lines.song.join(" ") : "")).toUpperCase()
    var artist = (lines && lines.rawArtist ? lines.rawArtist : (lines && lines.band ? lines.band.join(" ") : "")).toUpperCase()

    ctx.textAlign = "left"
    ctx.textBaseline = "top"
    ctx.font = "bold 12px monospace"
    var sLines = D.wrapText(ctx, song, 110, 3)
    var y = 60
    ctx.fillStyle = BRIGHT
    for (var i = 0; i < sLines.length; i++, y += 16) ctx.fillText(sLines[i], 9, y)

    if (artist) {
        y += 6
        ctx.fillStyle = CYAN
        ctx.font = "11px monospace"
        var aLines = D.wrapText(ctx, artist, 110, 2)
        for (i = 0; i < aLines.length; i++, y += 14) ctx.fillText("> " + aLines[i], 9, y)
    }

    scanlines(ctx)
    ctx.restore()
}

function weather(ctx, D, w, step) {
    ctx.save()
    crtBg(ctx)
    var k = D.sky(w.code)
    var label = k === "clear" ? (w.day ? "CLEAR" : "NIGHT") : k.toUpperCase()
    headerBar(ctx, "> METEO", label, CYAN)

    // Retro phosphor ASCII/pixel weather art
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 13px monospace"
    var anim = (step || 0) % 4
    if (k === "clear") {
        ctx.fillStyle = w.day ? AMBER : BRIGHT
        ctx.fillText(w.day ? (anim < 2 ? " \\ | / " : " - * - ") : "  .-.  ", 64, 34)
        ctx.fillText(w.day ? " -(O)- " : " (   ) ", 64, 48)
    } else if (k === "partly" || k === "cloud") {
        ctx.fillStyle = k === "partly" ? AMBER : CYAN
        ctx.fillText(k === "partly" ? " .--. *" : "  .--. ", 64, 34)
        ctx.fillStyle = BRIGHT
        ctx.fillText("(______) ", 64, 48)
    } else if (k === "fog") {
        ctx.fillStyle = CYAN
        ctx.fillText(anim < 2 ? " ~ ~ ~ " : "~ ~ ~ ~", 64, 36)
        ctx.fillText(anim < 2 ? "~ ~ ~ ~" : " ~ ~ ~ ", 64, 48)
    } else {
        ctx.fillStyle = BRIGHT
        ctx.fillText(" (____) ", 64, 34)
        ctx.fillStyle = k === "snow" ? BRIGHT : k === "storm" ? AMBER : CYAN
        var drops = k === "snow" ? (anim % 2 ? " *  *  *" : "*  *  * ") : k === "storm" ? (anim % 2 ? " / Z / " : "/  Z  /") : (anim % 2 ? " / / / " : "/ / / /")
        ctx.fillText(drops, 64, 48)
    }

    // Big temperature
    ctx.font = "bold 36px monospace"
    ctx.fillStyle = BRIGHT
    ctx.fillText(w.now + "\u00b0", 66, 86)

    // City + pin
    if (w.city) {
        ctx.font = "bold 11px monospace"
        ctx.fillStyle = PHOS
        var city = (w.here ? "* " : "> ") + w.city.toUpperCase()
        ctx.fillText(D.ellipsis(ctx, city, 112), 64, 120)
    }

    // High / low
    ctx.fillStyle = FRAME
    ctx.fillRect(10, 132, 108, 1)
    ctx.font = "bold 11px monospace"
    ctx.fillStyle = AMBER
    ctx.textAlign = "left"
    ctx.fillText("HI:" + w.high + "\u00b0", 14, 145)
    ctx.fillStyle = CYAN
    ctx.textAlign = "right"
    ctx.fillText("LO:" + w.low + "\u00b0", 114, 145)

    scanlines(ctx)
    ctx.restore()
}

function alarm(ctx, D, h, m, below, rings) {
    ctx.save()
    crtBg(ctx)
    headerBar(ctx, rings ? "! WAKE_UP" : "> ALARM", rings ? "ACTIVE" : "ARMED", AMBER)

    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 12px monospace"
    ctx.fillStyle = rings ? BRIGHT : AMBER
    ctx.fillText(rings ? "((( BELL )))" : "[  BELL  ]", 64, 42)

    ctx.font = "bold 34px monospace"
    ctx.fillStyle = AMBER
    ctx.fillText(D.hour(h) + ":" + D.two(m), 64, 84)

    var lbl = D.tr(below).toUpperCase()
    ctx.strokeStyle = AMBER
    ctx.strokeRect(14.5, 116.5, 99, 24)
    ctx.fillStyle = rings ? BRIGHT : PHOS
    ctx.font = "bold 12px monospace"
    ctx.fillText(D.ellipsis(ctx, lbl, 90), 64, 129)

    scanlines(ctx)
    ctx.restore()
}

function countdown(ctx, D, left) {
    ctx.save()
    crtBg(ctx)
    headerBar(ctx, "> LED_TEST", left + "S", AMBER)

    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 44px monospace"
    ctx.fillStyle = BRIGHT
    ctx.fillText(String(left), 64, 74)

    blockBar(ctx, 10, 114, 108, 12, 10, Math.min(10, Math.max(0, left)), AMBER)

    ctx.font = "bold 11px monospace"
    ctx.fillStyle = CYAN
    ctx.fillText("LIGHTS ACTIVE", 64, 142)

    scanlines(ctx)
    ctx.restore()
}

function clear(ctx, D, lines, done, rest) {
    ctx.save()
    crtBg(ctx)
    if (done) {
        headerBar(ctx, "> STATUS", "OK", PHOS)
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.font = "bold 24px monospace"
        ctx.fillStyle = PHOS
        ctx.fillText("[ OK ]", 64, 72)
        ctx.font = "bold 13px monospace"
        ctx.fillStyle = BRIGHT
        ctx.fillText(D.tr("CLEARED").toUpperCase(), 64, 112)
        scanlines(ctx)
        ctx.restore()
        return
    }

    headerBar(ctx, "! " + D.tr("CLEAR?").toUpperCase(), "CONFIRM", RED)

    var group = lines && lines.rawGroup ? lines.rawGroup.toUpperCase() : ""
    var who = lines && lines.rawWho ? lines.rawWho.toUpperCase() : ""
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    if (group) {
        ctx.fillStyle = CYAN
        ctx.font = "bold 10px monospace"
        ctx.fillText("[" + D.ellipsis(ctx, group, 104) + "]", 64, 52)
    }
    ctx.fillStyle = BRIGHT
    ctx.font = "bold 13px monospace"
    ctx.fillText(D.ellipsis(ctx, who, 110), 64, group ? 74 : 66)

    ctx.fillStyle = FRAME
    ctx.fillRect(10, 98, 108, 1)

    ctx.font = "bold 11px monospace"
    ctx.textAlign = "left"
    ctx.fillStyle = RED
    ctx.fillText("[-] " + D.tr("YES").toUpperCase(), 10, 118)
    ctx.textAlign = "right"
    ctx.fillStyle = PHOS
    ctx.fillText("[+] " + D.tr("NO").toUpperCase(), 118, 118)

    var r = rest === undefined ? 1 : Math.max(0, Math.min(1, rest))
    blockBar(ctx, 10, 138, 108, 8, 12, Math.ceil(r * 12), RED)

    scanlines(ctx)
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

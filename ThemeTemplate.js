// Lights Theme Template (API v1)
// Copy this file, rename it (e.g. my-theme.js), and customize any subset of callbacks.
// Rules: strict ES5 only (var, function, no let/const, no =>, no template literals).
// Canvas size: 128 x 160 pixels. Any omitted callback automatically falls back to Dots.

theme.api = 1
theme.id = "starter"
theme.name = "Starter Template"
theme.author = "Your Name"
theme.version = "1.0"
theme.description = "Minimal annotated starter theme for Callback Lights."

// Palette (stays private inside this file's closure)
var BG = "#080c12"
var PANEL = "#121a24"
var ACCENT = "#58d5f5"
var TEXT = "#f0f6fa"
var MUTED = "#7b8fa0"
var GREEN = "#3cd070"
var AMBER = "#ffaa33"
var RED = "#ff5048"

function clearBg(ctx) {
    ctx.fillStyle = BG
    ctx.fillRect(0, 0, 128, 160)
}

function headerClock(ctx, D, time) {
    ctx.fillStyle = MUTED
    ctx.font = "bold 11px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.clock(time), 64, 12)
}

// 1. Clock / idle face
theme.face = function(ctx, D, time, level, colon, signs) {
    clearBg(ctx)

    // Optional top signal/Wi-Fi row (signs is null in Plain mode)
    if (signs) {
        ctx.font = "bold 9px sans-serif"
        ctx.textBaseline = "middle"
        ctx.fillStyle = MUTED
        ctx.textAlign = "left"
        if (signs.mobile === "plane") ctx.fillText("PLANE", 8, 12)
        else if (signs.mobile === "none") ctx.fillText(D.tr("NO SIM"), 8, 12)
        else if (signs.mobile === "bars") ctx.fillText((signs.kind || "NET") + " " + signs.bars + "/5", 8, 12)

        if (signs.wifi > 0) {
            ctx.textAlign = "right"
            ctx.fillStyle = ACCENT
            ctx.fillText("W" + signs.wifi, 120, 12)
        }
    }

    // Date
    ctx.fillStyle = MUTED
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.day(time), 64, signs ? 42 : 34)

    // Time card
    D.roundRect(ctx, 10, signs ? 56 : 50, 108, 52, 10)
    ctx.fillStyle = PANEL
    ctx.fill()
    ctx.strokeStyle = ACCENT
    ctx.lineWidth = 1.5
    ctx.stroke()

    var timeStr = D.hour(time.getHours()) + (colon ? ":" : " ") + D.two(time.getMinutes())
    ctx.fillStyle = TEXT
    ctx.font = "bold 34px monospace"
    ctx.fillText(timeStr, 64, signs ? 83 : 77)

    // Battery bar
    if (level >= 0) {
        var barW = 84, bx = 22, by = 128
        D.roundRect(ctx, bx, by, barW, 8, 4)
        ctx.fillStyle = PANEL
        ctx.fill()
        var fillW = Math.max(4, Math.round(barW * Math.min(100, level) / 100))
        D.roundRect(ctx, bx, by, fillW, 8, 4)
        ctx.fillStyle = level <= 15 ? RED : level >= 80 ? GREEN : ACCENT
        ctx.fill()

        ctx.fillStyle = level <= 15 ? RED : MUTED
        ctx.font = "bold 11px sans-serif"
        ctx.fillText(level + "%", 64, 148)
    }
}

// 2. Charging (animated via t in seconds)
theme.charge = function(ctx, D, time, level, t) {
    clearBg(ctx)
    headerClock(ctx, D, time)
    var pct = Math.max(0, Math.min(100, level))
    ctx.fillStyle = GREEN
    ctx.font = "bold 34px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(pct + "%", 64, 72)

    var pulse = 0.5 + 0.5 * Math.sin(t * 4)
    ctx.fillStyle = pct >= 100 ? GREEN : AMBER
    ctx.globalAlpha = pct >= 100 ? 1 : (0.55 + 0.45 * pulse)
    ctx.font = "bold 11px sans-serif"
    ctx.fillText(pct >= 100 ? "CHARGED" : "CHARGING", 64, 108)
    ctx.globalAlpha = 1

    D.roundRect(ctx, 16, 128, 96, 10, 5)
    ctx.fillStyle = PANEL
    ctx.fill()
    D.roundRect(ctx, 16, 128, Math.max(6, Math.round(96 * pct / 100)), 10, 5)
    ctx.fillStyle = GREEN
    ctx.fill()
}

// 3. Low battery
theme.battery = function(ctx, D, time, level) {
    clearBg(ctx)
    headerClock(ctx, D, time)
    ctx.fillStyle = RED
    ctx.font = "bold 36px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(level + "%", 64, 82)
    ctx.font = "bold 11px sans-serif"
    ctx.fillText("LOW BATTERY", 64, 118)
}

// 4. Short incoming call
theme.callBig = function(ctx, D, time, line, blink) {
    clearBg(ctx)
    headerClock(ctx, D, time)
    ctx.fillStyle = blink ? GREEN : MUTED
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(D.tr("Incoming call").toUpperCase(), 64, 54)

    ctx.fillStyle = TEXT
    ctx.font = "bold 20px sans-serif"
    ctx.fillText(D.ellipsis(ctx, line, 112), 64, 96)
}

// 5. Messages, missed calls, app/long calls
theme.news = function(ctx, D, kind, time, lines, from, many, tint, blink, app) {
    clearBg(ctx)
    headerClock(ctx, D, time)
    var col = kind === "call" ? GREEN : kind === "missed" ? RED : (tint || ACCENT)
    D.roundRect(ctx, 12, 32, 104, 114, 10)
    ctx.fillStyle = PANEL
    ctx.fill()
    ctx.strokeStyle = col
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = col
    ctx.font = "bold 11px sans-serif"
    var tag = kind === "message" ? (app || "MESSAGE") : kind === "missed" ? D.tr("Missed call") : D.tr("Incoming call")
    ctx.fillText(D.ellipsis(ctx, tag + (many ? " (" + many + ")" : ""), 94), 64, 52)

    var who = lines.rawWho || (lines.who ? lines.who.join(" ") : "")
    ctx.fillStyle = TEXT
    ctx.font = "bold 14px sans-serif"
    var wrapped = D.wrapText(ctx, who, 94, 3)
    var y = 84
    for (var i = 0; i < wrapped.length; i++, y += 18) ctx.fillText(wrapped[i], 64, y)
}

// 6. Message text (supports single & multi-message chats)
theme.textPage = function(ctx, D, time, letter, part, age, tint, app) {
    clearBg(ctx)
    ctx.textAlign = "left"
    ctx.textBaseline = "middle"
    ctx.fillStyle = tint || ACCENT
    ctx.font = "bold 11px sans-serif"
    ctx.fillText(D.ellipsis(ctx, letter.rawWho || letter.head || D.tr("New message"), 84), 8, 13)
    ctx.textAlign = "right"
    ctx.fillStyle = MUTED
    ctx.font = "10px sans-serif"
    ctx.fillText(D.clock(time), 120, 13)

    ctx.fillStyle = TEXT
    ctx.font = "12px sans-serif"
    ctx.textAlign = "left"
    var perPage = 6
    var rows = letter.rawList && letter.rawList.length > 1
        ? D.wrapMessages(ctx, letter.rawList, 108, perPage, 3).lines
        : D.wrapText(ctx, letter.rawBody || "", 112, perPage * 3).map(function(s) { return { text: s, first: false } })
    var start = part * perPage
    for (var i = 0; i < perPage && start + i < rows.length; i++) {
        var y = 38 + i * 17
        if (rows[start + i].first) {
            ctx.fillStyle = ACCENT
            ctx.fillRect(6, y - 4, 3, 8)
            ctx.fillStyle = TEXT
        }
        ctx.fillText(rows[start + i].text, rows[start + i].first ? 13 : 8, y)
    }

    ctx.fillStyle = MUTED
    ctx.font = "10px sans-serif"
    ctx.textAlign = "left"
    ctx.fillText(age || "", 8, 149)
    if (letter.parts > 1) {
        ctx.textAlign = "right"
        ctx.fillText((part + 1) + "/" + letter.parts, 120, 149)
    }
}

// 7. Clear confirmation prompt
theme.clear = function(ctx, D, lines, done, rest) {
    clearBg(ctx)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    if (done) {
        ctx.fillStyle = GREEN
        ctx.font = "bold 18px sans-serif"
        ctx.fillText(D.tr("CLEARED"), 64, 80)
        return
    }
    ctx.fillStyle = RED
    ctx.font = "bold 16px sans-serif"
    ctx.fillText(D.tr("CLEAR?"), 64, 36)

    ctx.fillStyle = TEXT
    ctx.font = "bold 13px sans-serif"
    ctx.fillText(D.ellipsis(ctx, lines.rawWho || "", 112), 64, 78)

    ctx.font = "bold 12px sans-serif"
    ctx.fillStyle = RED;  ctx.textAlign = "left";  ctx.fillText("- " + D.tr("YES"), 12, 126)
    ctx.fillStyle = TEXT; ctx.textAlign = "right"; ctx.fillText("+ " + D.tr("NO"), 116, 126)

    if (rest !== undefined) {
        ctx.fillStyle = PANEL
        ctx.fillRect(10, 146, 108, 4)
        ctx.fillStyle = ACCENT
        ctx.fillRect(10, 146, Math.round(108 * Math.max(0, Math.min(1, rest))), 4)
    }
}

// 8. Music player (supports track / seek / pause / volume modes)
theme.music = function(ctx, D, time, lines, from, skip, loud, most, mode, playing) {
    clearBg(ctx)
    headerClock(ctx, D, time)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    var badge = loud >= 0 && most > 0
        ? ("VOL " + loud + "/" + most)
        : mode === "pause" ? (playing === false ? "PAUSED" : "PLAYING")
        : mode === "seek" ? "<< SEEK >>"
        : "|< TRACK >|"
    ctx.fillStyle = skip ? AMBER : ACCENT
    ctx.font = "bold 11px monospace"
    ctx.fillText(badge, 64, 38)

    var song = D.cleanSong(lines.rawSong, lines.rawArtist)
    var artist = D.cleanBand(lines.rawArtist)
    ctx.fillStyle = TEXT
    ctx.font = "bold 14px sans-serif"
    var sLines = D.wrapText(ctx, song || D.tr("MUSIC"), 112, 3)
    var y = 74
    for (var i = 0; i < sLines.length; i++, y += 18) ctx.fillText(sLines[i], 64, y)

    if (artist) {
        ctx.fillStyle = MUTED
        ctx.font = "12px sans-serif"
        ctx.fillText(D.ellipsis(ctx, artist, 112), 64, Math.min(144, y + 8))
    }
}

// 9. Weather
theme.weather = function(ctx, D, w, step) {
    clearBg(ctx)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"

    ctx.fillStyle = ACCENT
    ctx.font = "bold 12px monospace"
    ctx.fillText(D.sky(w.code).toUpperCase() + (w.day ? "" : " NIGHT"), 64, 24)

    ctx.fillStyle = TEXT
    ctx.font = "bold 38px sans-serif"
    ctx.fillText(w.now + "\u00b0", 64, 74)

    ctx.fillStyle = ACCENT
    ctx.font = "bold 13px sans-serif"
    ctx.fillText(D.ellipsis(ctx, (w.here ? "\u2022 " : "") + w.city, 112), 64, 116)

    ctx.fillStyle = MUTED
    ctx.font = "bold 11px sans-serif"
    ctx.fillText("\u2191" + w.high + "\u00b0   \u2193" + w.low + "\u00b0", 64, 140)
}

// 10. Alarm
theme.alarm = function(ctx, D, h, m, below, ringing) {
    clearBg(ctx)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = ringing ? AMBER : MUTED
    ctx.font = "bold 12px sans-serif"
    ctx.fillText(D.tr("ALARM"), 64, 34)

    ctx.fillStyle = ringing ? TEXT : AMBER
    ctx.font = "bold 34px monospace"
    ctx.fillText(D.hour(h) + ":" + D.two(m), 64, 82)

    ctx.fillStyle = TEXT
    ctx.font = "bold 12px sans-serif"
    ctx.fillText(D.tr(below), 64, 128)
}

// 11. Trying lights countdown
theme.countdown = function(ctx, D, left) {
    clearBg(ctx)
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = TEXT
    ctx.font = "bold 46px sans-serif"
    ctx.fillText(String(left), 64, 74)
    ctx.fillStyle = ACCENT
    ctx.font = "bold 12px sans-serif"
    ctx.fillText("LIGHTS", 64, 128)
}

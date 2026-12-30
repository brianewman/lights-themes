// Lights Theme (API v1) — C64
// Format: ES5 JavaScript (QtQuick 2.6 Canvas 2D + browser compatible, 128 x 160)

theme.api = 1
theme.id = "c64"
theme.name = "C64"
theme.author = "Brian Newman"
theme.version = "1.0"
theme.description = "Commodore 64 BASIC V2 with authentic 16-color Colodore VIC-II palette and PETSCII font."

// Commodore 64 theme: authentic C64 BASIC V2 colors, light-blue border, dark-blue screen,
// reverse-video disk directory headers, and chunky 6x7 double-stem PETSCII bitmap font.
// Strictly ES5 and QtQuick 2.6 Canvas 2D compatible (128 x 160).

// Authentic 16-color Commodore 64 VIC-II palette (Colodore by Pepto)
// Every pixel drawn by this theme uses strictly one of these 16 hardware colors.
var C64 = {
    BLACK:   "#000000", // 0
    WHITE:   "#ffffff", // 1
    RED:     "#813338", // 2
    CYAN:    "#75cec8", // 3
    PURPLE:  "#8e3c97", // 4
    GREEN:   "#56ac4d", // 5
    BLUE:    "#2e2c9b", // 6
    YELLOW:  "#edf171", // 7
    ORANGE:  "#8e5029", // 8
    BROWN:   "#553800", // 9
    LTRED:   "#c46c71", // 10
    DKGREY:  "#4a4a4a", // 11
    MDGREY:  "#7b7b7b", // 12
    LTGREEN: "#a9ff9f", // 13
    LTBLUE:  "#706deb", // 14
    LTGREY:  "#b2b2b2"  // 15
}

var BORDER = C64.LTBLUE
var BG = C64.BLUE
var TEXT = C64.LTBLUE       // authentic BASIC V2: border and text share color 14 (Light Blue)
var BRIGHT = C64.LTGREY     // color 15 (Light Grey)
var WHITE = C64.WHITE       // color 1  (White)
var CYAN = C64.CYAN         // color 3  (Cyan)
var YELLOW = C64.YELLOW     // color 7  (Yellow)
var GREEN = C64.LTGREEN     // color 13 (Light Green)
var RED = C64.LTRED         // color 10 (Light Red)
var ORANGE = C64.LTRED      // color 10 (Light Red; warm high-contrast on color 6 Blue)
var DIM = C64.DKGREY        // color 11 (Dark Grey)

function c64Tint(app) {
    var a = String(app || "").toLowerCase()
    if (a.indexOf("whatsapp") >= 0) return C64.GREEN
    if (a.indexOf("viber") >= 0) return C64.PURPLE
    if (a.indexOf("telegram") >= 0) return C64.CYAN
    if (a.indexOf("signal") >= 0) return C64.LTBLUE
    if (a.indexOf("mail") >= 0) return C64.YELLOW
    return C64.LTGREY
}

// Authentic chunky 6x7 double-stem C64 PETSCII uppercase bitmap glyphs (pitch 7px -> 16 cols in 112px)
var FONT = {
    " ": ["......","......","......","......","......","......","......"],
    "0": [".####.","##..##","##.###","###.##","##..##","##..##",".####."],
    "1": ["..##..",".###..","..##..","..##..","..##..","..##..","######"],
    "2": [".####.","##..##","....##","..###.",".##...","##....","######"],
    "3": [".####.","##..##","....##","..###.","....##","##..##",".####."],
    "4": ["...##.","..###.",".##.##","##..##","######","...##.","...##."],
    "5": ["######","##....","#####.","....##","....##","##..##",".####."],
    "6": [".####.","##....","#####.","##..##","##..##","##..##",".####."],
    "7": ["######","##..##","...##.","..##..",".##...",".##...",".##..."],
    "8": [".####.","##..##","##..##",".####.","##..##","##..##",".####."],
    "9": [".####.","##..##","##..##",".#####","....##","...##.",".####."],
    "A": ["..##..",".####.","##..##","######","##..##","##..##","##..##"],
    "B": ["#####.","##..##","##..##","#####.","##..##","##..##","#####."],
    "C": [".####.","##..##","##....","##....","##....","##..##",".####."],
    "D": ["####..","##.##.","##..##","##..##","##..##","##.##.","####.."],
    "E": ["######","##....","##....","####..","##....","##....","######"],
    "F": ["######","##....","##....","####..","##....","##....","##...."],
    "G": [".####.","##..##","##....","##.###","##..##","##..##",".####."],
    "H": ["##..##","##..##","##..##","######","##..##","##..##","##..##"],
    "I": [".####.","..##..","..##..","..##..","..##..","..##..",".####."],
    "J": ["..####","...##.","...##.","...##.","##.##.","##.##.",".###.."],
    "K": ["##..##","##.##.","####..","###...","####..","##.##.","##..##"],
    "L": ["##....","##....","##....","##....","##....","##....","######"],
    "M": ["##..##","######","######","##..##","##..##","##..##","##..##"],
    "N": ["##..##","###.##","######","##.###","##..##","##..##","##..##"],
    "O": [".####.","##..##","##..##","##..##","##..##","##..##",".####."],
    "P": ["#####.","##..##","##..##","#####.","##....","##....","##...."],
    "Q": [".####.","##..##","##..##","##..##","##.##.","##..##",".###.#"],
    "R": ["#####.","##..##","##..##","#####.","##.##.","##..##","##..##"],
    "S": [".####.","##..##","##....",".####.","....##","##..##",".####."],
    "T": ["######","..##..","..##..","..##..","..##..","..##..","..##.."],
    "U": ["##..##","##..##","##..##","##..##","##..##","##..##",".####."],
    "V": ["##..##","##..##","##..##","##..##","##..##",".####.","..##.."],
    "W": ["##..##","##..##","##..##","##..##","######","######","##..##"],
    "X": ["##..##","##..##",".####.","..##..",".####.","##..##","##..##"],
    "Y": ["##..##","##..##","##..##",".####.","..##..","..##..","..##.."],
    "Z": ["######","....##","...##.","..##..",".##...","##....","######"],
    ":": ["......","..##..","..##..","......","..##..","..##..","......"],
    ".": ["......","......","......","......","......","..##..","..##.."],
    ",": ["......","......","......","......","..##..","..##..",".##..."],
    "!": ["..##..","..##..","..##..","..##..","..##..","......","..##.."],
    "?": [".####.","##..##","...##.","..##..","..##..","......","..##.."],
    "\"": ["##.##.","##.##.","##.##.","......","......","......","......"],
    "'": ["..##..","..##..",".##...","......","......","......","......"],
    "-": ["......","......","......","######","......","......","......"],
    "+": ["......","..##..","..##..","######","..##..","..##..","......"],
    "/": ["....##","...##.","..##..",".##...","##....","......","......"],
    "(": ["...##.","..##..",".##...",".##...",".##...","..##..","...##."],
    ")": [".##...","..##..","...##.","...##.","...##.","..##..",".##..."],
    "[": [".####.",".##...",".##...",".##...",".##...",".##...",".####."],
    "]": [".####.","...##.","...##.","...##.","...##.","...##.",".####."],
    "|": ["..##..","..##..","..##..","..##..","..##..","..##..","..##.."],
    "%": ["##..##","##.##.","..##..",".##...","##.##.","##..##","......"],
    "*": ["......","##..##",".####.","######",".####.","##..##","......"],
    "#": [".#..#.","######",".#..#.",".#..#.","######",".#..#.","......"],
    "$": ["..##..",".#####","##.##.",".####.",".##.##","#####.","..##.."],
    "&": [".###..","##.##.",".###..","####.#","##.##.","##.##.",".###.#"],
    "<": ["...##.","..##..",".##...","##....",".##...","..##..","...##."],
    ">": [".##...","..##..","...##.","....##","...##.","..##..",".##..."],
    "=": ["......","......","######","......","######","......","......"],
    "\u00b0": [".###..","#...#.","#...#.",".###..","......","......","......"],
    "\u2191": ["..##..",".####.","######","..##..","..##..","..##..","......"],
    "\u2193": ["......","..##..","..##..","..##..","######",".####.","..##.."],
    "\u2665": [".#..#.","######","######","######",".####.","..##..","......"]
}

// Basic diacritic folding for PETSCII font
var FOLD = {
    "\u00c1": "A", "\u00c0": "A", "\u00c2": "A", "\u00c4": "A", "\u00c5": "A", "\u0104": "A",
    "\u010c": "C", "\u0106": "C", "\u00c7": "C",
    "\u010e": "D", "\u0110": "D",
    "\u00c9": "E", "\u011a": "E", "\u00c8": "E", "\u00ca": "E", "\u00cb": "E", "\u0118": "E",
    "\u00cd": "I", "\u00cc": "I", "\u00ce": "I", "\u00cf": "I",
    "\u0141": "L", "\u013d": "L", "\u0139": "L",
    "\u0147": "N", "\u0143": "N", "\u00d1": "N",
    "\u00d3": "O", "\u00d2": "O", "\u00d4": "O", "\u00d6": "O", "\u00d8": "O", "\u0150": "O",
    "\u0158": "R", "\u0154": "R",
    "\u0160": "S", "\u015a": "S", "\u015e": "S",
    "\u0164": "T", "\u0162": "T",
    "\u00da": "U", "\u016e": "U", "\u00d9": "U", "\u00db": "U", "\u00dc": "U", "\u0170": "U",
    "\u00dd": "Y", "\u0178": "Y",
    "\u017d": "Z", "\u0179": "Z", "\u017b": "Z"
}

function petStr(D, text) {
    var s = D.latin(String(text || "")).toUpperCase(), out = ""
    for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i)
        var mapped = FOLD[ch] || ch
        out += FONT[mapped] ? mapped : " "
    }
    return out
}

function padR(s, n) {
    s = String(s || "")
    if (s.length > n) return s.slice(0, n)
    while (s.length < n) s += " "
    return s
}

function clipStr(s, n) {
    s = String(s || "").trim()
    if (s.length <= n) return s
    return s.slice(0, Math.max(1, n - 2)).replace(/\s+$/, "") + ".."
}

function wrapPet(s, cols, maxLines) {
    var raw = String(s || "").replace(/\s+/g, " ").trim()
    if (!raw) return []
    var words = raw.split(" "), out = [], line = ""
    for (var i = 0; i < words.length; i++) {
        var w = words[i]
        var test = line ? line + " " + w : w
        if (test.length <= cols) { line = test; continue }
        if (line) {
            out.push(line)
            if (maxLines && out.length >= maxLines) { out[maxLines - 1] = clipStr(out[maxLines - 1] + " " + w, cols); return out }
            line = ""
        }
        while (w.length > cols) {
            out.push(w.slice(0, cols))
            w = w.slice(cols)
            if (maxLines && out.length >= maxLines) { out[maxLines - 1] = clipStr(out[maxLines - 1], cols); return out }
        }
        line = w
    }
    if (line) out.push(line)
    if (maxLines && out.length > maxLines) {
        out = out.slice(0, maxLines)
        out[maxLines - 1] = clipStr(out[maxLines - 1], cols)
    }
    return out
}

// Draw PETSCII string at (x, y) with pixel scale (sx, sy)
function pet(ctx, str, x, y, color, sx, sy) {
    sx = sx || 1
    sy = sy || sx
    var step = 7 * sx
    ctx.fillStyle = color || TEXT
    for (var i = 0; i < str.length; i++) {
        var g = FONT[str.charAt(i)]
        if (!g) { x += step; continue }
        for (var r = 0; r < 7; r++) {
            var row = g[r]
            for (var c = 0; c < 6; c++) {
                if (row.charAt(c) === "#") ctx.fillRect(x + c * sx, y + r * sy, sx, sy)
            }
        }
        x += step
    }
}

function petMid(ctx, str, y, color, sx, sy) {
    sx = sx || 1
    var w = str.length > 0 ? str.length * 7 * sx - sx : 0
    pet(ctx, str, Math.round((128 - w) / 2), y, color, sx, sy)
}

// Classic C64 screen: 4px light-blue border around a 120x152 dark-blue BASIC screen
function screen(ctx, borderCol) {
    ctx.fillStyle = borderCol || BORDER
    ctx.fillRect(0, 0, 128, 160)
    ctx.fillStyle = BG
    ctx.fillRect(4, 4, 120, 152)
}

// Reverse-video disk directory header: 0 "TITLE    " 2A
// Draws light-blue (or accent) reverse bar with dark-blue PETSCII text!
function dirHeader(ctx, D, title, rightCode, barColor) {
    var col = barColor || TEXT
    var t = clipStr(petStr(D, title), 10)
    var code = petStr(D, rightCode || "2A").slice(0, 2)
    // "0 " in normal video, then reverse-video disk name + id
    pet(ctx, "0", 7, 8, col, 1, 1)
    ctx.fillStyle = col
    ctx.fillRect(15, 7, 106, 9)
    var line = "\"" + padR(t, 10) + "\"" + padR(code, 2)
    pet(ctx, line, 16, 8, BG, 1, 1)
}

// Standard disk directory entry: NN "NAME"     PRG
function dirRow(ctx, D, blocks, name, ext, y, nameCol, extCol) {
    var b = padR(String(blocks), 3)
    var n = "\"" + clipStr(petStr(D, name), 8) + "\""
    var e = petStr(D, ext || "PRG").slice(0, 3)
    pet(ctx, b, 7, y, TEXT, 1, 1)
    pet(ctx, n, 28, y, nameCol || BRIGHT, 1, 1)
    pet(ctx, e, 100, y, extCol || TEXT, 1, 1)
}

// Blinking classic C64 BASIC READY. + solid block cursor
function readyCursor(ctx, y, on, color) {
    pet(ctx, "READY.", 7, y, color || TEXT, 1, 1)
    if (on) {
        ctx.fillStyle = color || TEXT
        ctx.fillRect(7, y + 10, 6, 7)
    }
}

// Big chunky PETSCII clock: HH:MM using 3x4 scaled 6x7 glyphs
function bigTime(ctx, D, h, m, colon, y, color) {
    var hh = D.hour(h), mm = D.two(m)
    var s = hh + (colon ? ":" : " ") + mm
    petMid(ctx, s, y, color || BRIGHT, 3, 4)
}

// Compact C64 block bar
function petBar(ctx, x, y, cells, lit, onCol, offCol) {
    for (var i = 0; i < cells; i++) {
        ctx.fillStyle = i < lit ? (onCol || YELLOW) : (offCol || DIM)
        ctx.fillRect(x + i * 9, y, 7, 8)
    }
}

// ---------- pages ----------

function face(ctx, D, time, level, colon, n) {
    ctx.save()
    screen(ctx)
    dirHeader(ctx, D, D.day(time), "2A", TEXT)

    // Optional signal & Wi-Fi line styled like disk directory entries
    if (n) {
        if (n.mobile === "plane") {
            pet(ctx, "FLIGHT MODE", 7, 22, CYAN, 1, 1)
        } else if (n.mobile === "none") {
            pet(ctx, petStr(D, D.tr("NO SIM")), 7, 22, RED, 1, 1)
        } else if (n.mobile === "bars") {
            var kind = petStr(D, n.kind || "NET").slice(0, 3)
            pet(ctx, kind, 7, 22, CYAN, 1, 1)
            for (var b = 0; b < 5; b++) {
                ctx.fillStyle = b < n.bars ? CYAN : DIM
                var bh = 3 + b
                ctx.fillRect(31 + b * 4, 29 - bh, 3, bh)
            }
        }
        if (n.wifi > 0) {
            pet(ctx, "WF", 85, 22, CYAN, 1, 1)
            for (var w = 0; w < 3; w++) {
                ctx.fillStyle = w < n.wifi ? CYAN : DIM
                ctx.fillRect(102 + w * 6, 23, 4, 6)
            }
        }
    } else {
        petMid(ctx, "**** CBM 8020 ****".slice(0, 16), 22, TEXT, 1, 1)
    }

    // Giant chunky PETSCII time in the center
    bigTime(ctx, D, time.getHours(), time.getMinutes(), colon, n ? 46 : 42, WHITE)

    // Subtle divider rule
    ctx.fillStyle = DIM
    ctx.fillRect(7, 88, 114, 1)

    // Disk directory footer rows
    if (level >= 0) {
        var low = level <= 15
        dirRow(ctx, D, level, "BATTERY", low ? "LOW" : "PRG", 96, low ? RED : BRIGHT, low ? RED : CYAN)
        petBar(ctx, 10, 108, 12, Math.round(level / 100 * 12), low ? RED : GREEN, DIM)
    }
    pet(ctx, "664 BLOCKS FREE.", 7, 122, TEXT, 1, 1)
    readyCursor(ctx, 134, colon, TEXT)
    ctx.restore()
}

function charge(ctx, D, time, level, t) {
    ctx.save()
    var pct = Math.max(0, Math.min(100, level < 0 ? 0 : level))
    var full = pct >= 100
    screen(ctx)
    dirHeader(ctx, D, "CHARGER", "80", full ? GREEN : YELLOW)

    var s = level >= 0 ? pct + "%" : "--%"
    petMid(ctx, s, 32, full ? GREEN : YELLOW, 3, 4)

    var cells = 12, filled = Math.round(pct / 100 * cells)
    var pulse = Math.floor(((t || 0) * 6) % Math.max(1, filled + 2))
    for (var i = 0; i < cells; i++) {
        if (i < filled) ctx.fillStyle = !full && i === pulse ? WHITE : (full ? GREEN : YELLOW)
        else if (!full && i === filled && ((t || 0) % 1.0) < 0.5) ctx.fillStyle = YELLOW
        else ctx.fillStyle = DIM
        ctx.fillRect(10 + i * 9, 74, 7, 12)
    }

    ctx.fillStyle = DIM
    ctx.fillRect(7, 94, 114, 1)
    dirRow(ctx, D, pct, D.clock(time), "CLK", 102, WHITE, CYAN)
    pet(ctx, full ? "POWER FULL." : "LOADING POWER...", 7, 116, full ? GREEN : TEXT, 1, 1)
    readyCursor(ctx, 132, Math.floor((t || 0) * 2) % 2 === 0, TEXT)
    ctx.restore()
}

function battery(ctx, D, time, level) {
    ctx.save()
    screen(ctx, RED)
    dirHeader(ctx, D, "LOW BATT", "!!", RED)

    petMid(ctx, level + "%", 34, RED, 3, 4)
    petBar(ctx, 10, 74, 12, Math.max(1, Math.round(level / 100 * 12)), RED, DIM)

    pet(ctx, "?OUT OF POWER", 7, 94, RED, 1, 1)
    pet(ctx, " ERROR", 7, 106, RED, 1, 1)
    dirRow(ctx, D, level, D.clock(time), "CLK", 120, WHITE, CYAN)
    readyCursor(ctx, 134, true, TEXT)
    ctx.restore()
}

function callBig(ctx, D, time, line, blink) {
    news(ctx, D, "call", time, { rawGroup: "", rawWho: line, rawApp: "" }, 0, "", GREEN, blink, "")
}

function news(ctx, D, kind, time, lines, from, many, tint, blink, app) {
    ctx.save()
    var isCall = kind === "call", isMissed = kind === "missed"
    screen(ctx, isCall && blink ? GREEN : isMissed ? RED : BORDER)

    var hdr = isCall ? "CALL IN" : isMissed ? "MISSED" : (many ? "MSG X" + many : "MESSAGE")
    var hdrCol = isCall ? GREEN : isMissed ? RED : CYAN
    dirHeader(ctx, D, hdr, "2A", hdrCol)

    petMid(ctx, D.clock(time), 22, TEXT, 1, 1)

    // App icon or PETSCII emblem
    if (isCall) {
        petMid(ctx, blink ? "((( RING )))" : " (  RING  ) ", 40, GREEN, 1, 2)
    } else if (isMissed) {
        petMid(ctx, "[X] MISSED", 40, RED, 1, 2)
    } else if (D.sign(app || "")) {
        D.drawSign(ctx, app, 51, 34, 1, c64Tint(app))
    } else {
        petMid(ctx, "[ NEW MAIL ]", 42, YELLOW, 1, 1)
    }

    var group = lines && lines.rawGroup ? petStr(D, lines.rawGroup) : ""
    var who = lines && lines.rawWho ? petStr(D, lines.rawWho) : ""

    ctx.fillStyle = DIM
    ctx.fillRect(7, 68, 114, 1)

    var y = 76
    if (group) {
        petMid(ctx, "\"" + clipStr(group, 14) + "\"", y, CYAN, 1, 1)
        y += 14
    }
    var wrapped = wrapPet(who, 15, group ? 2 : 3)
    var bigName = wrapped.length === 1 && !group && wrapped[0].length <= 7
    var sy = wrapped.length === 1 && !group ? 88 : y
    for (var i = 0; i < wrapped.length; i++) {
        petMid(ctx, wrapped[i], sy + i * 13, WHITE, bigName ? 2 : 1, bigName ? 2 : 1)
    }

    var cmd = isCall ? "OPEN TO ANSWER" : isMissed ? "LOAD\"LOG\",8" : "LOAD\"MSG\",8,1"
    pet(ctx, cmd, 7, 134, TEXT, 1, 1)
    if (blink) {
        ctx.fillStyle = TEXT
        ctx.fillRect(7, 145, 6, 7)
    }
    ctx.restore()
}

function textPage(ctx, D, time, l, part, age, tint, app) {
    ctx.save()
    screen(ctx)
    var head = l.rawGroup || l.rawWho || D.clock(time)
    dirHeader(ctx, D, head, l.parts > 1 ? ((part || 0) + 1) + "/" + l.parts : "TX", CYAN)

    var topY = 22
    if (l.rawGroup && l.rawWho) {
        pet(ctx, "\"" + clipStr(petStr(D, l.rawWho), 14) + "\"", 7, 21, YELLOW, 1, 1)
        topY = 34
    }

    var perPage = l.rawGroup ? 7 : 8
    if (l.rawList && l.rawList.length > 1) {
        var most = perPage * Math.max(1, l.parts || 3), rows = [], sum = 0, mi
        for (mi = l.rawList.length - 1; mi >= 0 && sum < most; mi--) {
            var ml = wrapPet(petStr(D, l.rawList[mi]), 15, most)
            if (!ml.length) continue
            rows.unshift(ml)
            sum += ml.length
        }
        var items = []
        for (mi = 0; mi < rows.length; mi++)
            for (var mj = 0; mj < rows[mi].length; mj++) items.push({ text: rows[mi][mj], first: mj === 0 })
        if (items.length > most) items = items.slice(items.length - most)
        var mp = Math.min(part || 0, Math.max(1, Math.ceil(items.length / perPage)) - 1)
        for (mi = 0; mi < perPage && mp * perPage + mi < items.length; mi++) {
            var item = items[mp * perPage + mi], my = topY + mi * 12
            if (item.first) { ctx.fillStyle = CYAN; ctx.fillRect(7, my + 1, 4, 5) }
            pet(ctx, item.text, 14, my, WHITE, 1, 1)
        }
    } else {
        var body = petStr(D, l.rawBody || (l.lines ? l.lines.join(" ") : ""))
        var all = wrapPet(body, 16, perPage * Math.max(1, l.parts || 1))
        var pages = Math.max(1, Math.ceil(all.length / perPage))
        var p = Math.min(part || 0, pages - 1)
        for (var i = 0; i < perPage && p * perPage + i < all.length; i++) {
            pet(ctx, all[p * perPage + i], 7, topY + i * 12, WHITE, 1, 1)
        }
    }

    ctx.fillStyle = DIM
    ctx.fillRect(7, 135, 114, 1)
    var ageS = petStr(D, age || "")
    pet(ctx, ageS, 7, 141, TEXT, 1, 1)
    if (l.parts > 1) {
        var pg = ((part || 0) + 1) + "/" + l.parts
        pet(ctx, pg, 121 - pg.length * 7, 141, CYAN, 1, 1)
    } else {
        var clk = D.clock(time)
        pet(ctx, clk, 121 - clk.length * 7, 141, CYAN, 1, 1)
    }
    ctx.restore()
}

function music(ctx, D, time, lines, from, skip, loud, most, mode, playing) {
    ctx.save()
    screen(ctx)
    dirHeader(ctx, D, "SID PLAYER", "64", CYAN)

    petMid(ctx, D.clock(time), 21, TEXT, 1, 1)

    if (loud >= 0 && most > 0) {
        pet(ctx, "VOL", 7, 36, YELLOW, 1, 1)
        petBar(ctx, 32, 35, 10, loud ? Math.max(1, Math.round(loud / most * 10)) : 0, YELLOW, DIM)
    } else if (mode === "pause") {
        ctx.fillStyle = skip ? YELLOW : GREEN
        ctx.fillRect(36, 34, 56, 11)
        petMid(ctx, playing === false ? "PLAY" : "PAUSE", 36, BG, 1, 1)
    } else {
        var isSeek = mode === "seek"
        pet(ctx, isSeek ? "<<" : "|<", 12, 36, skip < 0 ? YELLOW : WHITE, 1, 1)
        petMid(ctx, isSeek ? "SEEK" : "TRK", 36, TEXT, 1, 1)
        pet(ctx, isSeek ? ">>" : ">|", 102, 36, skip > 0 ? YELLOW : WHITE, 1, 1)
    }

    ctx.fillStyle = DIM
    ctx.fillRect(7, 52, 114, 1)

    var song = petStr(D, lines && lines.rawSong ? lines.rawSong : (lines && lines.song ? lines.song.join(" ") : ""))
    var artist = petStr(D, lines && lines.rawArtist ? lines.rawArtist : (lines && lines.band ? lines.band.join(" ") : ""))

    var sLines = wrapPet(song, 15, 3)
    var y = 60
    for (var i = 0; i < sLines.length; i++, y += 13) {
        petMid(ctx, i === 0 ? "\"" + clipStr(sLines[i], 14) + (sLines.length === 1 ? "\"" : "") : sLines[i] + (i === sLines.length - 1 ? "\"" : ""), y, WHITE, 1, 1)
    }
    if (artist) {
        y += 6
        var aLines = wrapPet(artist, 16, 2)
        for (i = 0; i < aLines.length; i++, y += 12) petMid(ctx, aLines[i], y, CYAN, 1, 1)
    }

    pet(ctx, "SID 6581", 7, 141, TEXT, 1, 1)
    pet(ctx, "PRG", 100, 141, GREEN, 1, 1)
    ctx.restore()
}

function drawSkyPet(ctx, D, code, day, step) {
    var k = D.sky(code), anim = (step || 0) % 4
    if (k === "clear") {
        if (day) {
            ctx.fillStyle = YELLOW
            ctx.fillRect(56, 26, 16, 14)
            ctx.fillRect(59, 23, 10, 20)
            var d = anim < 2 ? 12 : 14
            ctx.fillRect(63, 32 - d, 2, 4); ctx.fillRect(63, 32 + d - 4, 2, 4)
            ctx.fillRect(64 - d - 2, 32, 4, 2); ctx.fillRect(64 + d - 2, 32, 4, 2)
        } else {
            ctx.fillStyle = YELLOW
            ctx.fillRect(56, 23, 14, 18)
            ctx.fillStyle = BG
            ctx.fillRect(63, 21, 12, 14)
        }
        return
    }
    if (k === "partly" && day) {
        ctx.fillStyle = YELLOW
        ctx.fillRect(72, 22, 12, 10)
    }
    // Blocky C64 cloud
    ctx.fillStyle = k === "snow" || k === "partly" ? WHITE : BRIGHT
    ctx.fillRect(46, 30, 36, 10)
    ctx.fillRect(52, 24, 22, 8)
    if (k === "fog") {
        ctx.fillStyle = CYAN
        for (var f = 0; f < 2; f++) ctx.fillRect(44 + ((anim + f) % 2) * 4, 43 + f * 4, 36, 2)
    } else if (k === "rain" || k === "snow" || k === "storm") {
        ctx.fillStyle = k === "snow" ? WHITE : CYAN
        for (var i = 0; i < 4; i++) {
            var dy = ((step || 0) + i * 2) % 6
            ctx.fillRect(48 + i * 10, 42 + dy, 2, k === "snow" ? 2 : 4)
        }
        if (k === "storm" && (step || 0) % 6 < 4) {
            ctx.fillStyle = YELLOW
            ctx.fillRect(61, 40, 5, 4); ctx.fillRect(59, 44, 5, 4)
        }
    }
}

function weather(ctx, D, w, step) {
    ctx.save()
    screen(ctx)
    var k = D.sky(w.code)
    var tag = k === "clear" ? (w.day ? "CLEAR" : "NIGHT") : k.toUpperCase()
    dirHeader(ctx, D, "WEATHER", tag.slice(0, 2), CYAN)

    drawSkyPet(ctx, D, w.code, w.day, step)

    // Giant chunky PETSCII temperature
    petMid(ctx, String(w.now) + "\u00b0", 58, WHITE, 3, 4)

    ctx.fillStyle = DIM
    ctx.fillRect(7, 98, 114, 1)

    // City line (kept clean when w.city is empty so Android settings can overlay chosen city)
    if (w.city) {
        var city = (w.here ? "*" : "") + "\"" + clipStr(petStr(D, w.city), 12) + "\""
        petMid(ctx, city, 108, YELLOW, 1, 1)
    }

    // High / Low directory style
    var hi = "\u2191" + w.high + "\u00b0", lo = "\u2193" + w.low + "\u00b0"
    pet(ctx, hi, 14, 134, ORANGE, 1, 1)
    pet(ctx, lo, 114 - lo.length * 7, 134, CYAN, 1, 1)
    ctx.restore()
}

function alarm(ctx, D, h, m, below, rings) {
    ctx.save()
    screen(ctx, rings ? YELLOW : BORDER)
    dirHeader(ctx, D, rings ? "WAKE UP!" : "ALARM", "2A", rings ? YELLOW : ORANGE)

    bigTime(ctx, D, h, m, true, 40, YELLOW)

    ctx.fillStyle = DIM
    ctx.fillRect(7, 84, 114, 1)

    // Reverse-video label bar
    var lbl = clipStr(petStr(D, D.tr(below)), 14)
    ctx.fillStyle = rings ? YELLOW : TEXT
    ctx.fillRect(10, 98, 108, 15)
    petMid(ctx, lbl, 102, BG, 1, 1)

    readyCursor(ctx, 132, rings, TEXT)
    ctx.restore()
}

function countdown(ctx, D, left) {
    ctx.save()
    screen(ctx)
    dirHeader(ctx, D, "LIGHTS", String(left), YELLOW)

    petMid(ctx, String(left), 34, WHITE, 3, 4)
    petBar(ctx, 19, 78, 10, Math.min(10, Math.max(0, left)), YELLOW, DIM)

    petMid(ctx, "POKE 53280," + (left % 16), 106, CYAN, 1, 1)
    readyCursor(ctx, 130, left % 2 === 0, TEXT)
    ctx.restore()
}

function clear(ctx, D, lines, done, rest) {
    ctx.save()
    if (done) {
        screen(ctx, GREEN)
        dirHeader(ctx, D, "SCRATCHED", "OK", GREEN)
        petMid(ctx, "OK", 42, GREEN, 3, 4)
        petMid(ctx, "01,SCRATCHED", 96, WHITE, 1, 1)
        readyCursor(ctx, 130, true, TEXT)
        ctx.restore()
        return
    }

    screen(ctx, RED)
    dirHeader(ctx, D, D.tr("CLEAR?"), "!!", RED)

    var group = lines && lines.rawGroup ? petStr(D, lines.rawGroup) : ""
    var who = lines && lines.rawWho ? petStr(D, lines.rawWho) : ""
    if (group) {
        petMid(ctx, "\"" + clipStr(group, 14) + "\"", 34, CYAN, 1, 1)
        petMid(ctx, clipStr(who, 15), 52, WHITE, 1, 1)
    } else {
        petMid(ctx, "\"" + clipStr(who, 14) + "\"", 44, WHITE, 1, 1)
    }

    pet(ctx, "SCRATCH FILE?", 7, 78, RED, 1, 1)
    ctx.fillStyle = DIM
    ctx.fillRect(7, 94, 114, 1)

    var yes = "-" + petStr(D, D.tr("YES")).slice(0, 5)
    var no = "+" + petStr(D, D.tr("NO")).slice(0, 5)
    pet(ctx, yes, 10, 108, RED, 1, 1)
    pet(ctx, no, 118 - no.length * 7, 108, GREEN, 1, 1)

    var r = rest === undefined ? 1 : Math.max(0, Math.min(1, rest))
    petBar(ctx, 10, 136, 12, Math.ceil(r * 12), RED, DIM)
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

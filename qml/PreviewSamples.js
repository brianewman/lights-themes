.pragma library

// Sample screens for live 128 x 160 previewing inside the Sailfish Lights Themes app.
// Strictly ES5 / QtQuick 2.6 compatible.

var SCREENS = [
    { id: "clock",    label: "Clock" },
    { id: "plain",    label: "Plain Clock" },
    { id: "message",  label: "Message" },
    { id: "text",     label: "Message Text" },
    { id: "call",     label: "Incoming Call" },
    { id: "missed",   label: "Missed Call" },
    { id: "music",    label: "Music" },
    { id: "weather",  label: "Weather" },
    { id: "charge",   label: "Charging" },
    { id: "battery",  label: "Low Battery" },
    { id: "alarm",    label: "Alarm" },
    { id: "clear",    label: "Clear Prompt" },
    { id: "try",      label: "Trying Lights" }
]

function sampleTime() {
    var d = new Date()
    d.setHours(14, 35, 0, 0)
    return d
}

function paint(ctx, D, screenId, t) {
    var now = sampleTime()
    var colon = Math.floor(t) % 2 === 0
    var step = Math.floor(t * 4)

    if (screenId === "clock") {
        D.face(ctx, now, 78, colon, { mobile: "bars", bars: 4, kind: "LTE", wifi: 3 }, t)
    } else if (screenId === "plain") {
        D.face(ctx, now, 78, colon, null, t)
    } else if (screenId === "message") {
        var nl = D.newsLines("message", "Family: Alex", "WhatsApp")
        D.news(ctx, "message", now, nl, 0, "2", "#25d366", colon, "WhatsApp", t)
    } else if (screenId === "text") {
        var tl = D.textLines("Alex", ["Hey! Still on for coffee? \u2615", "Leaving in 5 mins \uD83D\uDE80"], "WhatsApp")
        D.textPage(ctx, now, tl, 0, D.tr("# MIN AGO").replace("#", "2"), "#25d366", "WhatsApp")
    } else if (screenId === "call") {
        D.callBig(ctx, now, "Mom", D.word(D.latin("Mom")), colon, t)
    } else if (screenId === "missed") {
        var ml = D.newsLines("missed", "Alex Mercer", "")
        D.news(ctx, "missed", now, ml, 0, "2", D.LOW, colon, "", t)
    } else if (screenId === "music") {
        var mus = D.musicLines("Bohemian Rhapsody", "Queen")
        var modes = ["track", "seek", "pause", "volume"]
        var mIdx = Math.floor(t / 3) % modes.length
        var mode = modes[mIdx]
        var loud = mode === "volume" ? 10 : -1
        D.music(ctx, now, mus, 0, 0, loud, 15, mode, true, t)
    } else if (screenId === "weather") {
        D.weather(ctx, { city: "Seattle", here: true, now: 61, code: 61, day: true, high: 65, low: 52 }, step, t)
    } else if (screenId === "charge") {
        D.charge(ctx, now, 68, t)
    } else if (screenId === "battery") {
        D.battery(ctx, now, 12, t)
    } else if (screenId === "alarm") {
        D.alarm(ctx, 7, 30, "ALARM", colon, t)
    } else if (screenId === "clear") {
        var cl = D.clearLines("message", "Alex", "WhatsApp")
        var rest = 1 - ((t % 4) / 4)
        D.clear(ctx, cl, false, rest, t)
    } else if (screenId === "try") {
        var sec = 10 - (Math.floor(t) % 10)
        D.countdown(ctx, sec, t)
    } else {
        D.face(ctx, now, 78, colon, { mobile: "bars", bars: 4, kind: "LTE", wifi: 3 }, t)
    }
}

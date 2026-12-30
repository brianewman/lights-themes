import QtQuick 2.6
import Sailfish.Silica 1.0
import Nemo.Configuration 1.0
import "Draw.js" as D

ApplicationWindow {
    id: app

    allowedOrientations: Orientation.Portrait
    initialPage: Component { MainPage {} }
    cover: Component { CoverPage {} }

    // Shared dconf contract with Lights data-only JSON theme hook (api: "json-1")
    ConfigurationValue { id: themePath; key: "/apps/lights-themes/path"; defaultValue: "" }
    ConfigurationValue { id: themeRev; key: "/apps/lights-themes/rev"; defaultValue: "0" }
    ConfigurationValue { id: themeApi; key: "/apps/lights-themes/api"; defaultValue: "" }
    ConfigurationValue { id: themeCaps; key: "/apps/lights-themes/capabilities"; defaultValue: "" }
    ConfigurationValue { id: themeStatus; key: "/apps/lights-themes/status"; defaultValue: "" }

    // Match user's phone settings in previews
    ConfigurationValue { id: clockFmt; key: "/sailfish/i18n/lc_timeformat24h"; defaultValue: "24"; onValueChanged: { D.setTwelve(value === "12"); previewRev++ } }
    ConfigurationValue { id: lightsLang; key: "/apps/lights-cover/language"; defaultValue: ""; onValueChanged: { D.setLanguage(value || "en"); previewRev++ } }

    readonly property string activePath: String(themePath.value || "").trim()
    readonly property string hookApi: String(themeApi.value || "")
    readonly property string hookCaps: String(themeCaps.value || "")
    readonly property string hookStatus: String(themeStatus.value || "")
    readonly property bool hookReady: hookApi === "json-1"
    readonly property bool hasPhase2: hookCaps.indexOf("scenes") >= 0
    readonly property bool hasPhase3: hookCaps.indexOf("anim") >= 0

    property int previewRev: 0
    property int catalogRev: 0
    property string previewError: ""
    property var loadedSources: ({})     // path -> { ok, name, author, description, phase, source, error }

    ListModel { id: themesModel }
    property alias themes: themesModel

    readonly property string bundledDir: "/usr/share/callback-lights-themes/themes"
    readonly property string userDir: "/home/defaultuser/.local/share/callback-lights/themes"
    readonly property string storageDir: "/home/defaultuser/android_storage/LightsThemes"

    property var userScanner: null
    property var storageScanner: null
    property var discoveredUserFiles: []
    property var discoveredStorageFiles: []

    function createScanner(dirPath, onList) {
        try {
            var qml =
                'import QtQuick 2.6; import Nemo.FileManager 1.0; ' +
                'FileModel { path: "' + dirPath + '"; nameFilters: ["*.json"]; includeDirectories: false; includeSystemFiles: false }'
            var m = Qt.createQmlObject(qml, app, "scanner")
            function collect() {
                var arr = []
                for (var i = 0; i < m.count; i++) {
                    var item = m.get ? m.get(i) : null
                    var fn = item ? (item.fileName || "") : ""
                    if (fn && /\.json$/.test(fn) && fn !== "manifest.json") arr.push(dirPath + "/" + fn)
                }
                onList(arr)
            }
            m.populatedChanged.connect(function() { if (m.populated) collect() })
            m.countChanged.connect(collect)
            if (m.populated) collect()
            return m
        } catch (e) {
            return null
        }
    }

    function readLocalFile(path, cb) {
        var x = new XMLHttpRequest()
        x.onreadystatechange = function() {
            if (x.readyState !== XMLHttpRequest.DONE) return
            cb(x.responseText || "")
        }
        try {
            x.open("GET", "file://" + path)
            x.send()
        } catch (e) {
            cb("")
        }
    }

    function inspectSource(path, source, fallbackMeta) {
        var name = (fallbackMeta && fallbackMeta.name) || path.split("/").pop().replace(/\.json$/, "")
        var info = {
            path: path,
            source: source,
            ok: false,
            name: name,
            author: (fallbackMeta && fallbackMeta.author) || "",
            description: (fallbackMeta && fallbackMeta.description) || "",
            phase: (fallbackMeta && fallbackMeta.phase) || 1,
            error: ""
        }
        if (!source) { info.error = "File not found or empty"; return info }
        if (source.length > 131072) { info.error = "File exceeds 128 KB limit"; return info }
        try {
            var data = JSON.parse(source)
            if (!data || typeof data !== "object" || Array.isArray(data)) { info.error = "Invalid JSON object"; return info }
            if (data.version !== undefined && Number(data.version) > 1) { info.error = "Unsupported version " + data.version; return info }
            if (data.name) info.name = String(data.name)
            if (data.author) info.author = String(data.author)
            if (data.description) info.description = String(data.description)
            info.phase = (data.fps && Number(data.fps) > 0) ? 3 : (data.screens && typeof data.screens === "object") ? 2 : 1
            info.ok = true
        } catch (e) {
            info.error = "Invalid JSON"
        }
        return info
    }

    function upsertTheme(entry) {
        for (var i = 0; i < themesModel.count; i++) {
            if (themesModel.get(i).path === entry.path) {
                themesModel.set(i, entry)
                catalogRev++
                return
            }
        }
        themesModel.append(entry)
        catalogRev++
    }

    function addThemeFromFile(path, origin, fallbackMeta) {
        readLocalFile(path, function(src) {
            var info = inspectSource(path, src, fallbackMeta)
            loadedSources[path] = info
            upsertTheme({
                path: path,
                name: info.name,
                author: info.author,
                description: info.error ? ("Error: " + info.error) : info.description,
                origin: origin,
                phase: info.phase,
                valid: info.ok
            })
            if (path === activePath) { loadIntoPreview(path); previewRev++ }
        })
    }

    function refreshCatalog() {
        loadedSources = {}
        themesModel.clear()
        themesModel.append({
            path: "",
            name: "Dots",
            author: "Lights",
            description: "Original Lights retro dot-matrix front screen.",
            origin: "Built-in",
            phase: 1,
            valid: true
        })
        catalogRev++

        readLocalFile(bundledDir + "/manifest.json", function(raw) {
            try {
                var man = JSON.parse(raw)
                var list = man && man.themes ? man.themes : []
                for (var i = 0; i < list.length; i++) {
                    var m = list[i]
                    if (m && m.file) addThemeFromFile(bundledDir + "/" + m.file, m.phase === 3 ? "Animated" : m.phase === 2 ? "Phase 2" : "Palette", m)
                }
            } catch (e) {}
        })

        for (var u = 0; u < discoveredUserFiles.length; u++)
            addThemeFromFile(discoveredUserFiles[u], "User", null)
        for (var s = 0; s < discoveredStorageFiles.length; s++)
            addThemeFromFile(discoveredStorageFiles[s], "Storage", null)

        if (activePath && activePath.indexOf(bundledDir + "/") !== 0) {
            var origin = activePath.indexOf(storageDir + "/") === 0 ? "Storage" : "User"
            addThemeFromFile(activePath, origin, null)
        }

        if (userScanner && userScanner.refresh) userScanner.refresh()
        if (storageScanner && storageScanner.refresh) storageScanner.refresh()
    }

    function loadIntoPreview(path) {
        previewError = ""
        if (!path) {
            D.clearTheme()
            previewRev++
            return
        }
        function applyJson(src) {
            // If Lights only has Phase 1 installed, preview colors-only so preview matches the phone!
            var effective = src
            if (hookReady && !hasPhase2) {
                try {
                    var obj = JSON.parse(src)
                    effective = JSON.stringify({ version: obj.version || 1, name: obj.name || "", colors: obj.colors || {} })
                } catch (e) {}
            }
            var res = D.loadThemeJson(effective)
            if (!res.ok) previewError = res.error
            previewRev++
        }
        var cached = loadedSources[path]
        if (cached && cached.source) { applyJson(cached.source); return }
        readLocalFile(path, applyJson)
    }

    function applyTheme(path) {
        themePath.value = path || ""
        themeRev.value = String(Date.now())
        loadIntoPreview(path || "")
    }

    function reloadActive() {
        refreshCatalog()
        themeRev.value = String(Date.now())
    }

    Component.onCompleted: {
        D.setTwelve(clockFmt.value === "12")
        D.setLanguage(lightsLang.value || "en")
        userScanner = createScanner(userDir, function(list) {
            app.discoveredUserFiles = list
            for (var i = 0; i < list.length; i++) app.addThemeFromFile(list[i], "User", null)
        })
        storageScanner = createScanner(storageDir, function(list) {
            app.discoveredStorageFiles = list
            for (var i = 0; i < list.length; i++) app.addThemeFromFile(list[i], "Storage", null)
        })
        refreshCatalog()
    }
}

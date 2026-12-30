import QtQuick 2.6
import Sailfish.Silica 1.0
import Nemo.Configuration 1.0
import "Draw.js" as D

ApplicationWindow {
    id: app

    allowedOrientations: Orientation.Portrait
    initialPage: Component { MainPage {} }
    cover: Component { CoverPage {} }

    // Shared dconf contract with Lights external theme hook (API v1)
    ConfigurationValue { id: themePath; key: "/apps/lights-themes/path"; defaultValue: "" }
    ConfigurationValue { id: themeRev; key: "/apps/lights-themes/rev"; defaultValue: "0" }
    ConfigurationValue { id: themeApi; key: "/apps/lights-themes/api"; defaultValue: "" }
    ConfigurationValue { id: themeStatus; key: "/apps/lights-themes/status"; defaultValue: "" }

    // Match user's phone settings in previews
    ConfigurationValue { id: clockFmt; key: "/sailfish/i18n/lc_timeformat24h"; defaultValue: "24"; onValueChanged: { D.setTwelve(value === "12"); previewRev++ } }
    ConfigurationValue { id: lightsLang; key: "/apps/lights-cover/language"; defaultValue: ""; onValueChanged: { D.setLanguage(value || "en"); previewRev++ } }

    readonly property string activePath: String(themePath.value || "").trim()
    readonly property string hookApi: String(themeApi.value || "")
    readonly property string hookStatus: String(themeStatus.value || "")
    readonly property bool hookReady: hookApi === "1"

    property int previewRev: 0
    property string previewError: ""
    property var loadedSources: ({})     // path -> { ok, name, author, version, description, callbacks, source, error }

    ListModel { id: themesModel }
    property alias themes: themesModel

    readonly property string bundledDir: "/usr/share/callback-lights-themes/themes"
    readonly property string userDir: "/home/defaultuser/.local/share/callback-lights/themes"
    readonly property string storageDir: "/home/defaultuser/android_storage/LightsThemes"

    // Optional Nemo.FileManager FileModel instances created safely at runtime
    property var userScanner: null
    property var storageScanner: null
    property var discoveredUserFiles: []
    property var discoveredStorageFiles: []

    function createScanner(dirPath, onList) {
        try {
            var qml =
                'import QtQuick 2.6; import Nemo.FileManager 1.0; ' +
                'FileModel { path: "' + dirPath + '"; nameFilters: ["*.js"]; includeDirectories: false; includeSystemFiles: false }'
            var m = Qt.createQmlObject(qml, app, "scanner")
            function collect() {
                var arr = []
                for (var i = 0; i < m.count; i++) {
                    var item = m.get ? m.get(i) : null
                    var fn = item ? (item.fileName || "") : ""
                    if (fn && /\.js$/.test(fn)) arr.push(dirPath + "/" + fn)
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
        var name = (fallbackMeta && fallbackMeta.name) || path.split("/").pop().replace(/\.js$/, "")
        var info = {
            path: path,
            source: source,
            ok: false,
            name: name,
            author: (fallbackMeta && fallbackMeta.author) || "",
            version: (fallbackMeta && fallbackMeta.version) || "",
            description: (fallbackMeta && fallbackMeta.description) || "",
            callbacks: 0,
            error: ""
        }
        if (!source) {
            info.error = "File not found or empty"
            return info
        }
        try {
            var t = {}
            var fn = new Function("theme", source)
            fn(t)
            if (t.api !== undefined && Number(t.api) > 1) {
                info.error = "Requires API v" + t.api
                return info
            }
            if (t.name) info.name = String(t.name)
            if (t.author) info.author = String(t.author)
            if (t.version) info.version = String(t.version)
            if (t.description) info.description = String(t.description)
            var names = ["face", "charge", "battery", "callBig", "news", "textPage", "clear", "music", "weather", "alarm", "countdown"]
            for (var i = 0; i < names.length; i++) if (typeof t[names[i]] === "function") info.callbacks++
            info.ok = true
        } catch (e) {
            info.error = String(e)
        }
        return info
    }

    function upsertTheme(entry) {
        for (var i = 0; i < themesModel.count; i++) {
            if (themesModel.get(i).path === entry.path) {
                themesModel.set(i, entry)
                return
            }
        }
        themesModel.append(entry)
    }

    function addThemeFromFile(path, origin, fallbackMeta) {
        readLocalFile(path, function(src) {
            var info = inspectSource(path, src, fallbackMeta)
            loadedSources[path] = info
            upsertTheme({
                path: path,
                name: info.name,
                author: info.author,
                version: info.version,
                description: info.error ? ("Error: " + info.error) : info.description,
                origin: origin,
                callbacks: info.callbacks,
                valid: info.ok
            })
            if (path === activePath) previewRev++
        })
    }

    function refreshCatalog() {
        loadedSources = {}
        themesModel.clear()
        themesModel.append({
            path: "",
            name: "Dots",
            author: "Lights",
            version: "Built-in",
            description: "Original Lights retro dot-matrix front screen.",
            origin: "Built-in",
            callbacks: 11,
            valid: true
        })

        // 1. Load bundled themes from manifest.json
        readLocalFile(bundledDir + "/manifest.json", function(raw) {
            try {
                var man = JSON.parse(raw)
                var list = man && man.themes ? man.themes : []
                for (var i = 0; i < list.length; i++) {
                    var m = list[i]
                    if (m && m.file) addThemeFromFile(bundledDir + "/" + m.file, "Bundled", m)
                }
            } catch (e) {}
        })

        // 2. Load any discovered user & storage themes
        for (var u = 0; u < discoveredUserFiles.length; u++)
            addThemeFromFile(discoveredUserFiles[u], "User", null)
        for (var s = 0; s < discoveredStorageFiles.length; s++)
            addThemeFromFile(discoveredStorageFiles[s], "Storage", null)

        // 3. If activePath points to a file not yet listed, add it directly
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
            D.clearCustomTheme()
            previewRev++
            return
        }
        var cached = loadedSources[path]
        if (cached && cached.source) {
            var res = D.loadCustomTheme(cached.source)
            if (!res.ok) previewError = res.error
            previewRev++
            return
        }
        readLocalFile(path, function(src) {
            var res2 = D.loadCustomTheme(src)
            if (!res2.ok) previewError = res2.error
            previewRev++
        })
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
        D.setThemeErrorHandler(function(e) { app.previewError = e })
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

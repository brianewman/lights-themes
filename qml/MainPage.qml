import QtQuick 2.6
import Sailfish.Silica 1.0
import "Draw.js" as D
import "PreviewSamples.js" as Samples

Page {
    id: page
    allowedOrientations: Orientation.Portrait

    property int selectedIndex: 0
    property string selectedPath: ""
    property int screenIndex: 0
    property real animT: 0
    property double animStart: Date.now()

    property string filterKind: "all"       // all, palette, rich, custom
    property bool searchOpen: false
    property string searchQuery: ""
    property bool didInitActive: false

    ListModel { id: filtered }

    readonly property var selectedItem: selectedIndex >= 0 && selectedIndex < filtered.count ? filtered.get(selectedIndex) : null
    readonly property bool isApplied: selectedItem ? selectedItem.path === app.activePath : (app.activePath === "")

    function headerStatus() {
        if (!app.hookReady) return "No hook"
        var s = app.hookStatus || ""
        if (s.indexOf("error") === 0) return s.replace(/^error\s+\S+:\s*/, "Error: ")
        return app.hasPhase3 ? "Animated" : app.hasPhase2 ? "Full themes" : "Palette mode"
    }

    function matchesFilter(item) {
        if (filterKind === "palette" && item.phase !== 1) return false
        if (filterKind === "rich" && item.phase !== 2) return false
        if (filterKind === "anim" && item.phase !== 3) return false
        if (filterKind === "custom" && item.origin !== "User" && item.origin !== "Storage") return false
        var q = searchQuery.trim().toLowerCase()
        if (q) {
            var hay = (item.name + " " + item.author + " " + item.description + " " + item.origin).toLowerCase()
            if (hay.indexOf(q) < 0) return false
        }
        return true
    }

    function rebuildFilter() {
        var targetPath = (!didInitActive && app.activePath) ? app.activePath : selectedPath
        filtered.clear()
        var foundIdx = -1
        for (var i = 0; i < app.themes.count; i++) {
            var item = app.themes.get(i)
            if (!matchesFilter(item)) continue
            if (item.path === targetPath) foundIdx = filtered.count
            filtered.append({
                path: item.path,
                name: item.name,
                author: item.author,
                description: item.description,
                origin: item.origin,
                phase: item.phase,
                valid: item.valid
            })
        }
        if (foundIdx >= 0) {
            if (targetPath === app.activePath) didInitActive = true
            selectedIndex = foundIdx
            selectedPath = filtered.get(foundIdx).path
            app.loadIntoPreview(selectedPath)
        } else if (filtered.count > 0) {
            selectedIndex = 0
            selectedPath = filtered.get(0).path
            app.loadIntoPreview(selectedPath)
        } else {
            selectedIndex = -1
        }
    }

    function selectIndex(idx) {
        if (filtered.count === 0) return
        selectedIndex = Math.max(0, Math.min(idx, filtered.count - 1))
        selectedPath = filtered.get(selectedIndex).path
        app.loadIntoPreview(selectedPath)
        themeList.positionViewAtIndex(selectedIndex, ListView.Contain)
    }

    function cycleTheme(delta) {
        if (filtered.count === 0) return
        var next = (selectedIndex + delta + filtered.count) % filtered.count
        selectIndex(next)
    }

    function cycleScreen(delta) {
        var n = Samples.SCREENS.length
        screenIndex = (screenIndex + delta + n) % n
        animStart = Date.now()
        animT = 0
        previewCanvas.requestPaint()
    }

    function setFilter(kind) {
        filterKind = kind
        rebuildFilter()
    }

    Connections {
        target: app
        onPreviewRevChanged: previewCanvas.requestPaint()
        onCatalogRevChanged: page.rebuildFilter()
    }

    Component.onCompleted: rebuildFilter()

    Timer {
        interval: 120
        repeat: true
        running: page.status === PageStatus.Active && Qt.application.active
        onTriggered: {
            page.animT = (Date.now() - page.animStart) / 1000
            if (D.themeSkits && D.themeSkits() > 1) D.setWake(Math.floor(page.animT / 9))
            previewCanvas.requestPaint()
        }
    }

    // ---------- PINNED TOP PANEL (always stays on screen while list scrolls below) ----------
    Column {
        id: topPanel
        anchors.top: parent.top
        anchors.left: parent.left
        anchors.right: parent.right
        spacing: Theme.paddingSmall

        // Compact 1-line title & hook status bar
        Item {
            width: parent.width
            height: Math.max(42, titleLbl.implicitHeight + Theme.paddingSmall * 2)

            Label {
                id: titleLbl
                anchors.left: parent.left
                anchors.leftMargin: Theme.horizontalPageMargin
                anchors.verticalCenter: parent.verticalCenter
                text: "Lights Themes"
                font.pixelSize: Theme.fontSizeMedium
                font.bold: true
                color: Theme.highlightColor
            }

            Label {
                anchors.right: parent.right
                anchors.rightMargin: Theme.horizontalPageMargin
                anchors.left: titleLbl.right
                anchors.leftMargin: Theme.paddingSmall
                anchors.verticalCenter: parent.verticalCenter
                horizontalAlignment: Text.AlignRight
                font.pixelSize: Theme.fontSizeExtraSmall
                color: !app.hookReady ? "#ffaa33" : (app.hookStatus.indexOf("error") === 0 ? "#ff6666" : Theme.secondaryHighlightColor)
                truncationMode: TruncationMode.Fade
                text: page.headerStatus()
            }

            Rectangle {
                anchors.left: parent.left; anchors.right: parent.right; anchors.bottom: parent.bottom
                height: 1; color: Theme.rgba(Theme.highlightColor, 0.22)
            }
        }

        // Warning banner only if JSON theme hook isn't active
        Rectangle {
            visible: !app.hookReady
            width: parent.width - Theme.horizontalPageMargin * 2
            height: warnLbl.implicitHeight + Theme.paddingSmall * 2
            anchors.horizontalCenter: parent.horizontalCenter
            radius: 6
            color: "#33ff9900"
            border.color: "#ffaa33"
            border.width: 1

            Label {
                id: warnLbl
                anchors.centerIn: parent
                width: parent.width - Theme.paddingMedium * 2
                wrapMode: Text.Wrap
                font.pixelSize: Theme.fontSizeExtraSmall
                color: "#ffd080"
                text: "Install Lights with JSON theme hook & enable Front screen."
            }
        }

        // Pinned preview + theme cycler + Apply
        Row {
            id: previewRow
            x: Theme.horizontalPageMargin
            width: parent.width - Theme.horizontalPageMargin * 2
            spacing: Theme.paddingMedium

            // Left: 128x160 live preview + compact screen cycler underneath
            Column {
                id: leftCol
                width: 132
                spacing: 2

                Rectangle {
                    id: previewFrame
                    width: 132
                    height: 164
                    color: "#000000"
                    border.color: page.isApplied ? Theme.highlightColor : "#444444"
                    border.width: 2
                    radius: 4

                    Canvas {
                        id: previewCanvas
                        x: 2; y: 2
                        width: 128
                        height: 160
                        onPaint: {
                            var ctx = getContext("2d")
                            ctx.clearRect(0, 0, 128, 160)
                            Samples.paint(ctx, D, Samples.SCREENS[page.screenIndex].id, page.animT)
                        }
                    }

                    MouseArea {
                        anchors.fill: parent
                        onClicked: page.cycleScreen(1)
                    }
                }

                // Compact screen cycler directly beneath preview
                Row {
                    width: 132
                    height: 32

                    BackgroundItem {
                        width: 26; height: 32
                        onClicked: page.cycleScreen(-1)
                        Label {
                            anchors.centerIn: parent
                            text: "\u2039"
                            font.pixelSize: Theme.fontSizeMedium
                            font.bold: true
                            color: parent.highlighted ? Theme.highlightColor : Theme.primaryColor
                        }
                    }

                    Label {
                        width: 80; height: 32
                        horizontalAlignment: Text.AlignHCenter
                        verticalAlignment: Text.AlignVCenter
                        font.pixelSize: Theme.fontSizeTiny
                        color: Theme.secondaryHighlightColor
                        truncationMode: TruncationMode.Fade
                        text: Samples.SCREENS[page.screenIndex].label
                    }

                    BackgroundItem {
                        width: 26; height: 32
                        onClicked: page.cycleScreen(1)
                        Label {
                            anchors.centerIn: parent
                            text: "\u203a"
                            font.pixelSize: Theme.fontSizeMedium
                            font.bold: true
                            color: parent.highlighted ? Theme.highlightColor : Theme.primaryColor
                        }
                    }
                }
            }

            // Right: ‹ Theme Name › cycler, metadata, description, Apply button
            Column {
                id: infoCol
                width: Math.max(100, previewRow.width - leftCol.width - previewRow.spacing)
                spacing: Theme.paddingSmall

                // Theme cycler bar: ‹ Theme Name ›
                Row {
                    width: parent.width
                    height: 38

                    BackgroundItem {
                        width: 32; height: 38
                        enabled: filtered.count > 1
                        onClicked: page.cycleTheme(-1)
                        Label {
                            anchors.centerIn: parent
                            text: "\u2039"
                            font.pixelSize: Theme.fontSizeLarge
                            font.bold: true
                            color: !parent.enabled ? Theme.secondaryColor : parent.highlighted ? Theme.highlightColor : Theme.primaryColor
                        }
                    }

                    Label {
                        width: parent.width - 64
                        height: 38
                        horizontalAlignment: Text.AlignHCenter
                        verticalAlignment: Text.AlignVCenter
                        text: page.selectedItem ? page.selectedItem.name : "None"
                        font.pixelSize: Theme.fontSizeMedium
                        font.bold: true
                        color: Theme.highlightColor
                        truncationMode: TruncationMode.Fade
                    }

                    BackgroundItem {
                        width: 32; height: 38
                        enabled: filtered.count > 1
                        onClicked: page.cycleTheme(1)
                        Label {
                            anchors.centerIn: parent
                            text: "\u203a"
                            font.pixelSize: Theme.fontSizeLarge
                            font.bold: true
                            color: !parent.enabled ? Theme.secondaryColor : parent.highlighted ? Theme.highlightColor : Theme.primaryColor
                        }
                    }
                }

                Label {
                    width: parent.width
                    horizontalAlignment: Text.AlignHCenter
                    text: page.selectedItem
                        ? (page.selectedItem.origin
                           + " \u2022 " + (page.selectedIndex + 1) + "/" + filtered.count
                           + (page.selectedItem.phase === 2 && app.hookReady && !app.hasPhase2 ? " (colors)" : ""))
                        : ""
                    font.pixelSize: Theme.fontSizeExtraSmall
                    color: Theme.secondaryColor
                    truncationMode: TruncationMode.Fade
                }

                Label {
                    width: parent.width
                    wrapMode: Text.Wrap
                    maximumLineCount: 3
                    elide: Text.ElideRight
                    font.pixelSize: Theme.fontSizeExtraSmall
                    color: app.previewError ? "#ff6666" : Theme.secondaryHighlightColor
                    text: app.previewError
                        ? ("Error: " + app.previewError)
                        : (page.selectedItem ? page.selectedItem.description : "No themes match this filter.")
                }

                Button {
                    width: parent.width
                    preferredWidth: parent.width
                    text: page.isApplied ? "Active" : "Apply"
                    enabled: !!page.selectedItem && page.selectedItem.valid && !page.isApplied
                    onClicked: app.applyTheme(page.selectedItem.path)
                }
            }
        }

        // Filter chips + toggleable Search button
        Row {
            x: Theme.horizontalPageMargin
            width: parent.width - Theme.horizontalPageMargin * 2
            spacing: 6

            Repeater {
                model: [
                    { key: "all",     label: "All" },
                    { key: "palette", label: "Colors" },
                    { key: "rich",    label: "Rich" },
                    { key: "anim",    label: "Anim" },
                    { key: "custom",  label: "User" }
                ]
                delegate: BackgroundItem {
                    width: chipLbl.implicitWidth + 18
                    height: 34
                    onClicked: page.setFilter(modelData.key)

                    Rectangle {
                        anchors.fill: parent
                        radius: 17
                        color: page.filterKind === modelData.key
                            ? Theme.rgba(Theme.highlightColor, 0.28)
                            : Theme.rgba(Theme.primaryColor, 0.08)
                        border.color: page.filterKind === modelData.key ? Theme.highlightColor : "transparent"
                        border.width: 1
                    }

                    Label {
                        id: chipLbl
                        anchors.centerIn: parent
                        text: modelData.label
                        font.pixelSize: Theme.fontSizeTiny
                        font.bold: page.filterKind === modelData.key
                        color: page.filterKind === modelData.key ? Theme.highlightColor : Theme.primaryColor
                    }
                }
            }

            BackgroundItem {
                width: findLbl.implicitWidth + 16
                height: 34
                onClicked: {
                    page.searchOpen = !page.searchOpen
                    if (!page.searchOpen) {
                        searchField.text = ""
                    } else {
                        searchField.forceActiveFocus()
                    }
                }

                Rectangle {
                    anchors.fill: parent
                    radius: 17
                    color: (page.searchOpen || page.searchQuery.length > 0)
                        ? Theme.rgba(Theme.highlightColor, 0.28)
                        : Theme.rgba(Theme.primaryColor, 0.08)
                    border.color: (page.searchOpen || page.searchQuery.length > 0) ? Theme.highlightColor : "transparent"
                    border.width: 1
                }

                Label {
                    id: findLbl
                    anchors.centerIn: parent
                    text: page.searchOpen ? "\u2715" : "Find"
                    font.pixelSize: Theme.fontSizeTiny
                    font.bold: page.searchOpen || page.searchQuery.length > 0
                    color: (page.searchOpen || page.searchQuery.length > 0) ? Theme.highlightColor : Theme.primaryColor
                }
            }
        }

        // Collapsible live search field (takes 0 px when closed)
        SearchField {
            id: searchField
            width: parent.width
            visible: page.searchOpen
            height: visible ? implicitHeight : 0
            placeholderText: "Search themes..."
            onTextChanged: {
                page.searchQuery = text
                page.rebuildFilter()
            }
        }

        Rectangle {
            width: parent.width
            height: 1
            color: Theme.rgba(Theme.highlightColor, 0.22)
        }
    }

    // ---------- INDEPENDENT SCROLLABLE THEME LIST ----------
    SilicaListView {
        id: themeList
        anchors.top: topPanel.bottom
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.bottom: parent.bottom
        clip: true
        model: filtered

        PullDownMenu {
            MenuItem {
                text: page.searchOpen ? "Close Search" : "Search Themes"
                onClicked: {
                    page.searchOpen = !page.searchOpen
                    if (!page.searchOpen) searchField.text = ""
                    else searchField.forceActiveFocus()
                }
            }
            MenuItem {
                text: "Reset to Built-in Dots"
                onClicked: app.applyTheme("")
            }
            MenuItem {
                text: "Reload Themes"
                onClicked: app.reloadActive()
            }
        }

        delegate: BackgroundItem {
            width: themeList.width
            height: Math.max(54, rowCol.implicitHeight + Theme.paddingSmall * 2)

            onClicked: {
                if (index === page.selectedIndex && model.valid) {
                    app.applyTheme(model.path)
                } else {
                    page.selectIndex(index)
                }
            }

            Rectangle {
                visible: index === page.selectedIndex
                width: 4
                height: parent.height - Theme.paddingSmall * 2
                anchors.left: parent.left
                anchors.verticalCenter: parent.verticalCenter
                color: Theme.highlightColor
                radius: 2
            }

            Row {
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.leftMargin: Theme.horizontalPageMargin
                anchors.rightMargin: Theme.horizontalPageMargin
                anchors.verticalCenter: parent.verticalCenter
                spacing: Theme.paddingSmall

                Column {
                    id: rowCol
                    width: parent.width - badgeLbl.implicitWidth - Theme.paddingSmall

                    Label {
                        width: parent.width
                        text: model.name
                        font.pixelSize: Theme.fontSizeSmall
                        font.bold: index === page.selectedIndex
                        color: index === page.selectedIndex ? Theme.highlightColor : Theme.primaryColor
                        truncationMode: TruncationMode.Fade
                    }

                    Label {
                        width: parent.width
                        text: model.origin + (model.author ? " \u2022 " + model.author : "")
                        font.pixelSize: Theme.fontSizeTiny
                        color: model.valid ? Theme.secondaryColor : "#ff6666"
                        truncationMode: TruncationMode.Fade
                    }
                }

                Label {
                    id: badgeLbl
                    anchors.verticalCenter: parent.verticalCenter
                    font.pixelSize: Theme.fontSizeTiny
                    font.bold: true
                    color: model.path === app.activePath ? "#50e080" : Theme.secondaryColor
                    text: model.path === app.activePath ? "ACTIVE" : (model.valid ? "" : "ERROR")
                }
            }
        }

        ViewPlaceholder {
            enabled: filtered.count === 0
            text: "No matching themes"
            hintText: "Try All or clear search"
        }

        VerticalScrollDecorator {}
    }
}

import QtQuick 2.6
import Sailfish.Silica 1.0
import "Draw.js" as D
import "PreviewSamples.js" as Samples

Page {
    id: page
    allowedOrientations: Orientation.Portrait

    property int selectedIndex: 0
    property int screenIndex: 0
    property real animT: 0
    property double animStart: Date.now()

    readonly property var selectedItem: selectedIndex >= 0 && selectedIndex < app.themes.count ? app.themes.get(selectedIndex) : null
    readonly property string selectedPath: selectedItem ? selectedItem.path : ""
    readonly property bool isApplied: selectedPath === app.activePath

    function formatHookStatus(s) {
        if (!s || s === "builtin") return "Built-in Dots"
        if (s.indexOf("ok") === 0) return "Applied"
        if (s.indexOf("error") === 0) return s.replace(/^error\s+\S+:\s*/, "Error: ")
        return s
    }

    function selectIndex(idx) {
        if (app.themes.count === 0) return
        selectedIndex = Math.max(0, Math.min(idx, app.themes.count - 1))
        app.loadIntoPreview(selectedPath)
    }

    function cycleScreen(delta) {
        var n = Samples.SCREENS.length
        screenIndex = (screenIndex + delta + n) % n
        animStart = Date.now()
        animT = 0
        previewCanvas.requestPaint()
    }

    Connections {
        target: app
        onPreviewRevChanged: previewCanvas.requestPaint()
    }

    Connections {
        target: app.themes
        onCountChanged: {
            // Highlight currently active theme once catalog finishes loading
            for (var i = 0; i < app.themes.count; i++) {
                if (app.themes.get(i).path === app.activePath) {
                    selectedIndex = i
                    app.loadIntoPreview(app.activePath)
                    return
                }
            }
        }
    }

    Timer {
        interval: 120
        repeat: true
        running: page.status === PageStatus.Active && Qt.application.active
        onTriggered: {
            page.animT = (Date.now() - page.animStart) / 1000
            previewCanvas.requestPaint()
        }
    }

    // Physical keypad support for Callback 8020
    focus: true
    Keys.onUpPressed: selectIndex(selectedIndex - 1)
    Keys.onDownPressed: selectIndex(selectedIndex + 1)
    Keys.onLeftPressed: cycleScreen(-1)
    Keys.onRightPressed: cycleScreen(1)
    Keys.onReturnPressed: if (selectedItem && selectedItem.valid) app.applyTheme(selectedPath)
    Keys.onEnterPressed: if (selectedItem && selectedItem.valid) app.applyTheme(selectedPath)

    SilicaFlickable {
        anchors.fill: parent
        contentHeight: mainCol.height + Theme.paddingLarge

        PullDownMenu {
            MenuItem {
                text: "Reset to Built-in Dots"
                onClicked: app.applyTheme("")
            }
            MenuItem {
                text: "Reload Themes"
                onClicked: app.reloadActive()
            }
        }

        Column {
            id: mainCol
            width: parent.width
            spacing: Theme.paddingSmall

            PageHeader {
                title: "Lights Themes"
                description: app.hookReady
                    ? ("Hook API v" + app.hookApi + " \u2022 " + page.formatHookStatus(app.hookStatus))
                    : "Lights theme hook not detected"
            }

            // Warning banner if Lights theme hook is not active
            Rectangle {
                visible: !app.hookReady
                width: parent.width - Theme.horizontalPageMargin * 2
                height: warnLbl.implicitHeight + Theme.paddingMedium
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
                    text: "Enable Front screen in Lights (with theme hook) so chosen themes appear on the cover."
                }
            }

            // Live 128x160 front-screen preview panel (auto-sized so multi-line descriptions never overlap)
            Column {
                width: parent.width
                spacing: Theme.paddingSmall
                topPadding: Theme.paddingSmall

                Row {
                    id: previewRow
                    x: Theme.horizontalPageMargin
                    width: parent.width - Theme.horizontalPageMargin * 2
                    spacing: Theme.paddingMedium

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

                    Column {
                        id: infoCol
                        width: Math.max(100, previewRow.width - previewFrame.width - previewRow.spacing)
                        spacing: Theme.paddingSmall

                        Label {
                            width: parent.width
                            text: page.selectedItem ? page.selectedItem.name : "Dots"
                            font.pixelSize: Theme.fontSizeMedium
                            font.bold: true
                            color: Theme.highlightColor
                            truncationMode: TruncationMode.Fade
                        }

                        Label {
                            width: parent.width
                            text: page.selectedItem
                                ? (page.selectedItem.origin + (page.selectedItem.version ? " \u2022 v" + page.selectedItem.version : ""))
                                : ""
                            font.pixelSize: Theme.fontSizeExtraSmall
                            color: Theme.secondaryColor
                            truncationMode: TruncationMode.Fade
                        }

                        Label {
                            width: parent.width
                            wrapMode: Text.Wrap
                            maximumLineCount: 4
                            elide: Text.ElideRight
                            font.pixelSize: Theme.fontSizeExtraSmall
                            color: app.previewError ? "#ff6666" : Theme.secondaryHighlightColor
                            text: app.previewError
                                ? ("Error: " + app.previewError)
                                : (page.selectedItem ? page.selectedItem.description : "")
                        }

                        Button {
                            width: parent.width
                            preferredWidth: parent.width
                            text: page.isApplied ? "Active" : "Apply"
                            enabled: !!page.selectedItem && page.selectedItem.valid && !page.isApplied
                            onClicked: app.applyTheme(page.selectedPath)
                        }
                    }
                }

                // Screen cycler row
                Row {
                    id: screenRow
                    anchors.horizontalCenter: parent.horizontalCenter
                    spacing: Theme.paddingMedium

                    BackgroundItem {
                        width: Theme.itemSizeExtraSmall
                        height: Theme.itemSizeExtraSmall
                        onClicked: page.cycleScreen(-1)
                        Label {
                            anchors.centerIn: parent
                            text: "\u2039"
                            font.pixelSize: Theme.fontSizeLarge
                            font.bold: true
                            color: parent.highlighted ? Theme.highlightColor : Theme.primaryColor
                        }
                    }

                    Label {
                        anchors.verticalCenter: parent.verticalCenter
                        font.pixelSize: Theme.fontSizeSmall
                        color: Theme.secondaryHighlightColor
                        text: Samples.SCREENS[page.screenIndex].label + " (" + (page.screenIndex + 1) + "/" + Samples.SCREENS.length + ")"
                    }

                    BackgroundItem {
                        width: Theme.itemSizeExtraSmall
                        height: Theme.itemSizeExtraSmall
                        onClicked: page.cycleScreen(1)
                        Label {
                            anchors.centerIn: parent
                            text: "\u203a"
                            font.pixelSize: Theme.fontSizeLarge
                            font.bold: true
                            color: parent.highlighted ? Theme.highlightColor : Theme.primaryColor
                        }
                    }
                }
            }

            SectionHeader {
                text: "Available Themes (" + app.themes.count + ")"
            }

            Repeater {
                model: app.themes
                delegate: BackgroundItem {
                    width: page.width
                    height: Math.max(Theme.itemSizeSmall, rowCol.implicitHeight + Theme.paddingMedium)
                    highlighted: down || index === page.selectedIndex

                    onClicked: {
                        if (page.selectedIndex === index && model.valid) {
                            app.applyTheme(model.path)
                        } else {
                            page.selectIndex(index)
                        }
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
                                font.pixelSize: Theme.fontSizeMedium
                                color: index === page.selectedIndex ? Theme.highlightColor : Theme.primaryColor
                                truncationMode: TruncationMode.Fade
                            }

                            Label {
                                width: parent.width
                                text: model.origin + (model.author ? " \u2022 " + model.author : "") + (model.callbacks < 11 ? " \u2022 " + model.callbacks + "/11" : "")
                                font.pixelSize: Theme.fontSizeExtraSmall
                                color: model.valid ? Theme.secondaryColor : "#ff6666"
                                truncationMode: TruncationMode.Fade
                            }
                        }

                        Label {
                            id: badgeLbl
                            anchors.verticalCenter: parent.verticalCenter
                            font.pixelSize: Theme.fontSizeExtraSmall
                            font.bold: true
                            color: model.path === app.activePath ? "#50e080" : Theme.secondaryColor
                            text: model.path === app.activePath ? "ACTIVE" : (model.valid ? "" : "ERROR")
                        }
                    }
                }
            }

            Label {
                x: Theme.horizontalPageMargin
                width: parent.width - Theme.horizontalPageMargin * 2
                wrapMode: Text.Wrap
                font.pixelSize: Theme.fontSizeExtraSmall
                color: Theme.secondaryColor
                topPadding: Theme.paddingMedium
                text: "Add custom .js themes to ~/.local/share/callback-lights/themes/ or android_storage/LightsThemes/, then pull down to Reload."
            }
        }
    }
}

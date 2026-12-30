import QtQuick 2.6
import Sailfish.Silica 1.0
import "Draw.js" as D
import "PreviewSamples.js" as Samples

CoverBackground {
    id: cover

    function activeName() {
        for (var i = 0; i < app.themes.count; i++) {
            if (app.themes.get(i).path === app.activePath) return app.themes.get(i).name
        }
        return "Dots"
    }

    Connections {
        target: app
        onPreviewRevChanged: coverCanvas.requestPaint()
        onActivePathChanged: coverCanvas.requestPaint()
    }

    Column {
        anchors.centerIn: parent
        spacing: Theme.paddingSmall

        Label {
            anchors.horizontalCenter: parent.horizontalCenter
            text: cover.activeName()
            font.pixelSize: Theme.fontSizeSmall
            font.bold: true
            color: Theme.highlightColor
        }

        Rectangle {
            anchors.horizontalCenter: parent.horizontalCenter
            width: 100
            height: 124
            color: "#000000"
            border.color: Theme.highlightColor
            border.width: 1

            Canvas {
                id: coverCanvas
                anchors.fill: parent
                anchors.margins: 2
                onPaint: {
                    var ctx = getContext("2d")
                    ctx.save()
                    ctx.clearRect(0, 0, width, height)
                    ctx.scale(width / 128, height / 160)
                    Samples.paint(ctx, D, "clock", 0)
                    ctx.restore()
                }
            }
        }
    }

    CoverActionList {
        CoverAction {
            iconSource: "image://theme/icon-cover-refresh"
            onTriggered: app.reloadActive()
        }
    }
}

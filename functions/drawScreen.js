//------------vars------------
var stockedNotif = false

// paths
paths = [
    [40, 0, 12, "d"],
    [40, 120, 12, "a"],
    [240, 130, 3, "d"],
    [400, 130, 8, "d"],
]
const pathColour = "#3d2d13"
const pathWidth = 40

// camera
var lastCameraX = undefined
var lastCameraY = undefined

// player facing directions
const directions = {
    east: 0,
    southeast: Math.PI / 4,
    south: Math.PI / 2,
    southwest: (3 * Math.PI) / 4,
    west: Math.PI,
    northwest: -(3 * Math.PI) / 4,
    north: -Math.PI / 2,
    northeast: -Math.PI / 4
}

var aimDot = {
    x: 0,
    y: 0,
}

var showAimDot = false

//------------functions------------
function drawScreen() {
    // draw bg
    ctx.fillStyle = "#222222"
    ctx.fillRect(0, 0, WORLD_X, WORLD_Y)

    // draw paths
    for (let i = 0; i < paths.length; i++) {
        thisPath = paths[i]
        ctx.fillStyle = pathColour

        if (thisPath[3] == "d") {
            ctx.fillRect(
                thisPath[0],
                thisPath[1],
                pathWidth,
                thisPath[2] * pathWidth
            )
        } else if (thisPath[3] == "a") {
            ctx.fillRect(
                thisPath[0],
                thisPath[1],
                thisPath[2] * pathWidth,
                pathWidth
            )
        }
    }

    // draw places BEHIND player
    for (let j = 0; j < places.length; j++) {
        currentPlaceDrawing = places[j]
        ctx.fillStyle = currentPlaceDrawing.colour
        ctx.fillRect(
            currentPlaceDrawing.x,
            currentPlaceDrawing.y,
            currentPlaceDrawing.width,
            currentPlaceDrawing.height
        )

        if (currentPlaceDrawing.selected && currentPlaceDrawing.type !== "store1" && currentPlaceDrawing.type !== "store2") {
            ctx.strokeStyle = "#eeeeee"
            ctx.lineWidth = 2
            ctx.strokeRect(currentPlaceDrawing.x, currentPlaceDrawing.y, currentPlaceDrawing.width, currentPlaceDrawing.height)
        }
        else if (currentPlaceDrawing.type === "farm") {
            ctx.strokeStyle = "#222222"
            ctx.lineWidth = 1
            ctx.strokeRect(currentPlaceDrawing.x, currentPlaceDrawing.y, currentPlaceDrawing.width, currentPlaceDrawing.height)
        }
    }

    /*if (cameraX !== lastCameraX || cameraY !== lastCameraY) {
        lastCameraX = cameraX
        lastCameraY = cameraY

        grid.clearRect(0, 0, 500, 500)
        grid.save()
        grid.translate(-cameraX, -cameraY)

        // draw tiling grid 20x20
        grid.strokeStyle = "#ff0000"
        for (let i = cameraX; i < (cameraX + 500) * 20; i += 20) {
            for (let j = cameraY; j < (cameraY + 500) * 20; j += 20) {
                grid.strokeRect(i, j, 20, 20)
            }
        }

        grid.restore()
    }*/

    // draw stores and stocked notif
    for (const storeName in stores) {
        const store = stores[storeName]
        drawStockedNotif(store, storeName)
    }

    // rotate player
    const halfOfWidth = player.width / 2

    ctx.save()
    ctx.translate(player.x + halfOfWidth, player.y + halfOfWidth)

    ctx.rotate(directions[player.facing])

    // draw player
    ctx.fillStyle = player.colour
    ctx.fillRect(-halfOfWidth, -halfOfWidth, player.width, player.width)

    ctx.beginPath()
    ctx.moveTo(halfOfWidth, -halfOfWidth) // 0,0 as ctx translated to middle of player
    ctx.lineTo(halfOfWidth, halfOfWidth)
    ctx.strokeStyle = "#ffffff"
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.restore()

    // draw aim dot
    if (showAimDot) {
        const playerCenterX = player.x + (player.width / 2)
        const playerCenterY = player.y + (player.width /2 )

        aimDot.x = playerCenterX + (20 * player.xMultiplier)
        aimDot.y = playerCenterY + (20 * -player.yMultiplier)

        ctx.beginPath()
        ctx.arc(aimDot.x, aimDot.y, 2, 0, 2 * Math.PI, false)
        ctx.fillStyle = "#b9c2ff"
        ctx.fill()
    }
}

function drawClock() {
    let clockCentreX = 250
    let clockCentreY = 250

    // draw clock
    ctx.beginPath()
    ctx.arc(clockCentreX, clockCentreY, 200, 0, 2 * Math.PI)
    ctx.strokeStyle = "white"
    ctx.lineWidth = 10
    ctx.stroke()
    ctx.fillStyle = "#414f4f"
    ctx.fill()

    // draw notches
    ctx.lineWidth = 5
    ctx.strokeStyle = "white"
    ctx.beginPath()

    // U and R
    ctx.moveTo(250, 50)
    ctx.lineTo(250, 100)
    ctx.moveTo(450, 250)
    ctx.lineTo(400, 250)

    // D and L
    ctx.moveTo(250, 450)
    ctx.lineTo(250, 400)
    ctx.moveTo(50, 250)
    ctx.lineTo(100, 250)

    ctx.stroke()

    // draw hand
    clockHandAngle = (baseTime % 360) - 90

    ctx.save()
    ctx.translate(clockCentreX, clockCentreY)
    ctx.rotate((clockHandAngle * Math.PI) / 180)
    ctx.fillStyle = "#ffff48"
    ctx.fillRect(-3, -2.5, 180, 5)
    ctx.restore()

    // draw pin
    ctx.beginPath()
    ctx.arc(clockCentreX, clockCentreY, 2, 0, 2 * Math.PI)
    ctx.fillStyle = "black"
    ctx.fill()

    overlayUI += `
        <div style="
            display: flex;
            position: absolute;
            color: white;
            font-size: 18px;
            padding: 10px 0px;
            top: 250px;
            width: 500px;
            justify-content: center;
        ">
            <p style="
                border: 2px solid #8f8f8f;
                background-color: #acab8b9b;
                width: 100px;
                text-align: center;
                margin-top: 0px;
                margin-bottom: 0px;
                padding: 3px 15px;
            ">
                ${day}:${hour}:${formattedMinute}
            </p>
        </div>`
}

function drawStockedNotif(thisStore, thisStoreName) {
    const thisStoreTemplate = placesTemplate.find(
        (places) => places.type === thisStoreName
    )
    if (thisStoreTemplate) {
        if (thisStore.stocked && !thisStore.stockedNotif) {
            thisStore.stockedNotif = true
        }
        if (thisStore.stockedNotif && thisStore.opened) {
            thisStore.stockedNotif = false
        }

        if (thisStore.stockedNotif) {
            ctx.fillStyle = "#cc00bb"
            ctx.fillRect(
                thisStoreTemplate.x + thisStoreTemplate.width - 20,
                thisStoreTemplate.y + thisStoreTemplate.height - 20,
                20,
                20
            )
        }
    }
}

//------------vars------------
// init player
var player = {
    x: 0,
    y: 0,
    width: 20,
    speed: 1,
    colour: "#ff0000",
    shape: "square",
    facing: "east",
    xMultiplier: 1,
    yMultiplier: 1,
}

var collided = false

var currentCollidedPlace = {}
var currentFarmID = 0

//------------functions------------
function tryUpdateMovement(dx, dy) {
    for (let i = 0; i < places.length; i++) {
        // check all places so no conflict with currentCollidedPlace used for non-wall places
        const place = places[i]
        if (
            place.type === "wall" &&
            player.x + player.width + dx > place.x &&
            player.x + dx < place.x + place.width &&
            player.y + player.width + dy > place.y &&
            player.y + dy < place.y + place.height
        ) {
            return
        }

        // CHANGE COLLISION CHECK TO BE BY STEP - IF PLAYER SPEED = 5,
        // CHECK THAT EVERY MOVEMENT FROM X=0 TO X=5 IS VALID
    }

    player.x += dx
    player.y += dy
}

function updateMovement() {
    if (
        ((keys.w && keys.d) || (keys["arrowright"] && keys["arrowup"])) &&
        player.x < WORLD_X - player.width &&
        player.y > 0
    ) {
        tryUpdateMovement(0.7071, -0.7071)
        player.facing = "northeast"
        player.xMultiplier = 0.7071
        player.yMultiplier = 0.7071
    } else if (
        ((keys.s && keys.d) || (keys["arrowdown"] && keys["arrowright"])) &&
        player.y < WORLD_Y - player.width &&
        player.x < WORLD_X - player.width
    ) {
        tryUpdateMovement(0.7071, 0.7071)
        player.facing = "southeast"
        player.xMultiplier = 0.7071
        player.yMultiplier = -0.7071
    } else if (
        ((keys.a && keys.s) || (keys["arrowleft"] && keys["arrowdown"])) &&
        player.y < WORLD_Y - player.width &&
        player.x > 0
    ) {
        tryUpdateMovement(-0.7071, 0.7071)
        player.facing = "southwest"
        player.xMultiplier = -0.7071
        player.yMultiplier = -0.7071
    } else if (
        ((keys.w && keys.a) || (keys["arrowup"] && keys["arrowleft"])) &&
        player.x > 0 &&
        player.y < WORLD_Y - player.width
    ) {
        tryUpdateMovement(-0.7071, -0.7071)
        player.facing = "northwest"
        player.xMultiplier = -0.7071
        player.yMultiplier = 0.7071
    } else {
        if ((keys.w || keys["arrowup"]) && player.y > 0) {
            tryUpdateMovement(0, -player.speed)
            player.facing = "north"
            player.yMultiplier = 1
            player.xMultiplier = 0
        } else if (
            (keys.d || keys["arrowright"]) &&
            player.x < WORLD_X - player.width
        ) {
            tryUpdateMovement(player.speed, 0)
            player.facing = "east"
            player.xMultiplier = 1
            player.yMultiplier = 0
        } else if (
            (keys.s || keys["arrowdown"]) &&
            player.y < WORLD_Y - player.width
        ) {
            tryUpdateMovement(0, player.speed)
            player.facing = "south"
            player.yMultiplier = -1
            player.xMultiplier = 0
        } else if ((keys.a || keys["arrowleft"]) && player.x > 0) {
            tryUpdateMovement(-player.speed, 0)
            player.facing = "west"
            player.xMultiplier = -1
            player.yMultiplier = 0
        }
    }
}

function playerCollision() {
    // resets inFarm for displaying playerInventory
    inFarm = false
    currentCollidedPlace = {}

    for (let i = 0; i < places.length; i++) {
        const place = places[i]
        if (
            aimDot.x >= place.x &&
            aimDot.x <= place.x + place.width &&
            aimDot.y >= place.y &&
            aimDot.y <= place.y + place.height
        ) {
            currentCollidedPlace = place
            collided = true

            if (currentCollidedPlace.type !== "wall")
                currentCollidedPlace.selected = true

            if (currentCollidedPlace.type === "character") {
                collidedWithCharacter()
                if (!dialogueOpened) {
                    overlayUI += `
                    <div style="
                        display: block;
                        position: absolute;
                        left: ${player.x - cameraX - 50}px;
                        top: ${player.y - cameraY - 35}px;
                        color: white;
                    ">
                        <p>press e to talk</p>
                    </div>`
                }
                //debugBar.textcontext = `collided with character! (${currentCollidedPlace.colour})`
            } else if (currentCollidedPlace.type === "farm") {
                currentFarmID = currentCollidedPlace.farmId
                selectedFarmID = currentFarmID
                collidedWithFarm()
            } else if (currentCollidedPlace.type === "clockTower") {
                collidedWithClockTower()
            } else {
                checkPlayerInsidePlace()
            }
            return
        }
    }
}

function checkPlayerInsidePlace() {
    if (
        player.x + player.width > currentCollidedPlace.x &&
        player.x < currentCollidedPlace.x + currentCollidedPlace.width &&
        player.y + player.width > currentCollidedPlace.y &&
        player.y < currentCollidedPlace.y + currentCollidedPlace.height
    ) {
        showAimDot = false
        if (
            currentCollidedPlace.type === "store1" ||
            currentCollidedPlace.type === "store2"
        ) {
            collidedWithStore(stores[currentCollidedPlace.type])
            if (!stores["store1"].opened && !stores["store2"].opened) {
                overlayUI += `
                        <div style="
                            display: block;
                            position: absolute;
                            left: ${player.x - cameraX - 50}px;
                            top: ${player.y - cameraY - 35}px;
                            color: white;
                        ">
                            <p>press e to open store</p>
                        </div>`
            }
            //debugBar.textcontext = `collided with store! (${currentCollidedPlace.colour})`
        } else if (currentCollidedPlace.type === "merchant") {
            collidedWithMerchant()
        }
    }
}

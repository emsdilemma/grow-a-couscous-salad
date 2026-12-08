//------------vars------------
// init player
var player = {
    x: 0,
    y: 0,
    width: 20,
    speed: 1,
    colour: "#ff0000",
    shape: "square",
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
    if ((keys.w || keys["arrowup"]) && player.y > 0) tryUpdateMovement(0, -player.speed)
    if ((keys.s || keys["arrowdown"]) && player.y < WORLD_Y - player.width)
        tryUpdateMovement(0, player.speed)
    if ((keys.a || keys["arrowleft"]) && player.x > 0) tryUpdateMovement(-player.speed, 0)
    if ((keys.d || keys["arrowright"]) && player.x < WORLD_X - player.width)
        tryUpdateMovement(player.speed, 0)
}

function playerCollision() {
    // resets inFarm for displaying playerInventory
    inFarm = false
    currentCollidedPlace = {}

    for (let i = 0; i < places.length; i++) {
        const place = places[i]
        if (
            player.x + player.width >= place.x &&
            player.x <= place.x + place.width &&
            player.y + player.width >= place.y &&
            player.y <= place.y + place.height
        ) {
            currentCollidedPlace = place
            collided = true

            if (currentCollidedPlace.type !== "wall") currentCollidedPlace.selected = true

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

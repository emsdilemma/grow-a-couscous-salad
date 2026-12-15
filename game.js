//------------vars------------
// init debug
const debugBar = document.getElementById("debugBar")
var paused = false
var pauseButtonPressed = false
var enableDebugVar = false

var pressedI = false
var inventoryOpen = false

var fadeHeldDisplay = false

// init canvas
const canvas = document.getElementById("gameCanvas")
const ctx = canvas.getContext("2d")


const overlay = document.getElementById("overlay")
var overlayUI = ""
var lastOverlayUI = null

const WORLD_X = 500 //10000
const WORLD_Y = 500 //10000

var cameraX = 0
var cameraY = 0

// init keyboard
const keys = {}

// init time
var lastTime = 0

// init gameState and save file header
var gameState = []
const header = `###PROJECT COUSCOUS SAVE FILE###\n###MADE WITH LESBIAN VIBES AND AND TRANS GIRL'S HEART###`


//------------input listeners------------
function pressedKey(event) {
    keys[event.key.toLowerCase()] = true
}
function unPressedKey(event) {
    keys[event.key.toLowerCase()] = false
}

window.addEventListener("keydown", pressedKey)
window.addEventListener("keyup", unPressedKey)

//------------enable debug------------
function enableDebug() {
    enableDebugVar = true
}

//------------functions------------
function frameLoop() {
    requestAnimationFrame(loop)
}

function debugFunctions() {
    if (enableDebugVar) {
        document.getElementById("overlayTestingButton").style = "display: block;"
        document.getElementById("overlayTestingButton").innerHTML = `
        <button style="width: 150px; height: 50px; position: absolute; left: 8px;" title="overlay testing">
            overlay testing (tab + enter)
        </button>`

        //debugBar.textContent = JSON.stringify(places)
        //debugBar.textContent = JSON.stringify(playerInventory)
        //debugBar.textContent = `x,y: ${player.x}, ${player.y}`
        //debugBar.textContent = `d:h:m ${day}:${hour}:${formattedMinute}`
        //debugBar.textContent = JSON.stringify(merchantGUI)
        //debugBar.textContent = baseTime
        //debugBar.textContent = insidePlace

        if (keys.p) {
            if (!pauseButtonPressed) {
                paused = !paused
                pauseButtonPressed = true
            }
        } else {
            pauseButtonPressed = false
        }

        if (keys.c && keys.control) {
            console.log(gameState)
        }
    }
}

function keyPressFunctions() {
    if (keys.i) {
        if (!pressedI) {
            inventoryOpen = !inventoryOpen
            pressedI = true
        }
    } else {
        pressedI = false
    }

    if (keys.shift) {
        player.speed = 10
    } else {
        player.speed = 1
    }

    if (keys.f9) enableDebugVar = true
}

function scrollCamera() {
    // removes ghosting
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // centre + scroll camera
    cameraX = player.x - 500/2
    cameraY = player.y - 500/2

    cameraX = Math.max(0, Math.min(cameraX, WORLD_X - 500))
    cameraY = Math.max(0, Math.min(cameraY, WORLD_Y - 500))

    ctx.save()
    ctx.translate(-cameraX, -cameraY)
}

function mainGameProcessFunctions() {
    // reset showAimDot
    showAimDot = true

    // check load game file input and change warn
    document.getElementById("loadInput").addEventListener("change", () => {
        if (document.getElementById("loadInput").files?.[0]?.name.indexOf(".ccs") !== -1) {
            document.getElementById("loadFileWarn").textContent = ""
        }
        else {
            document.getElementById("loadFileWarn").textContent = "Only .ccs files accepted."
        }
    })

    if (paused) {
        overlayUI += `<div style="
            width: 500px;
            height: 500px;
            background-color: #111111ad;
        "></div>`
    } else {
        // place places
        if (!placedPlaces) placePlaces()

        // only if any interface is not open
        if (
            !dialogueOpened &&
            !stores["store1"].opened &&
            !stores["store2"].opened &&
            !readClockTower &&
            !merchantOpened
        ) {
            updateMovement()
            fadeHeldDisplay = false
        } else {
            fadeHeldDisplay = true
        }

        // collisions
        // reset collision
        collided = false
        playerCollision()

        holdItem()
        displayHeldItem()
        displayMoney()
        changeMerchantButtonColour()

        if (lastTime != baseTime) {
            // these run on game clock
            //console.log("run game clock", baseTime)
            lastTime = baseTime

            growFarms()
            stockStore()
            valuateItems()
        }
    }
}

function renderPlacesGUI (){
    // render outside of collision detector
    if (stores["store1"].opened || stores["store2"].opened) renderStore()
    if (dialogueOpened) renderCharacterDialogue(selectedDialogueOption)
    if (merchantOpened) renderMerchant()
}

function inventoryFunctions() {
    if (collided && !inFarm) inventoryOpen = false
    if (inventoryOpen) showInventory()
}

function drawOnTopLayer() {
    if (readClockTower) drawClock()
    
    if (overlayUI !== lastOverlayUI) {
        overlay.innerHTML = overlayUI
        lastOverlayUI = overlayUI
    }

    for (let i = 0; i < places.length; i++) {
        if (places.type !== "wall") places[i].selected = false
    }
}

function loadGameState() {
    for (const entry of gameState) {
        if (entry.variable === 'day') {
            day = entry.value
        }
        if (entry.variable === 'hour') {
            hour = entry.value
        }
        if (entry.variable === 'minute') {
            minute = entry.value
        }
        if (entry.variable === 'places') {
            places = entry.value
        }
        if (entry.variable === 'stores') {
            stores = entry.value
        }
        if (entry.variable === 'merchantGUI') {
            merchantGUI = entry.value
        }
        if (entry.variable === 'player') {
            player = entry.value
        }
        if (entry.variable === 'playerInventory') {
            playerInventory = entry.value
        }
        if (entry.variable === 'playerMoney') {
            playerMoney = entry.value
        }
        if (entry.variable === 'itemHeldIndex') {
            itemHeldIndex = entry.value
        }
    }
}

//------------tick clock------------
clock = setInterval(countTime, 1000)

//------------make save/load buttons------------
document.getElementById("saveButton").addEventListener("click", () => {
    const gameState = [
        {variable: 'day', value: day},
        {variable: 'hour', value: hour},
        {variable: 'minute', value: minute},
        {variable: 'places', value: places},
        {variable: 'stores', value: stores},
        {variable: 'merchantGUI', value: merchantGUI},
        {variable: 'player', value: player},
        {variable: 'playerInventory', value: playerInventory},
        {variable: 'playerMoney', value: playerMoney},
        {variable: 'itemHeldIndex', value: itemHeldIndex},
    ]

    const timeNow = new Date().toISOString()
    const saveFileName = "couscous_SAVE-" + timeNow.slice(0, -5) + ".ccs"
    const data = header + "\n" + JSON.stringify(gameState, null, 2)
    generateSaveFile([data], saveFileName, "text/plain;charset=utf-8")
})

document.getElementById("loadButton").addEventListener("click", async () => {
    const loadFile = document.getElementById("loadInput").files?.[0] // ? stops execution if undefined
    if (loadFile) {
        if (loadFile.name.indexOf(".ccs") !== -1) {
            const loadFileData = await loadFile.text() // wait until the file has finished being read
            const dataStartIndex = loadFileData.indexOf(header) + header.length
            const parsedLoadData = JSON.parse(loadFileData.slice(dataStartIndex).trim()) // trim() removes whitespace

            gameState = parsedLoadData
            loadGameState()
        }
    }
})

//------------main loop------------
function loop() {
    //------------clear overlay------------
    overlayUI = ""

    //------------run functions------------
    debugFunctions()

    keyPressFunctions()
    scrollCamera()

    mainGameProcessFunctions()
    renderPlacesGUI()
    
    inventoryFunctions()

    //------------draw last------------
    drawScreen()

    //------------restore, then draw overlay fixed to screen------------
    ctx.restore()

    //------------draw places IN FRONT of player------------
    drawOnTopLayer()
    
    //------------loopy loop------------
    frameLoop()
}

//------------initial call------------
// clear load game file input
document.getElementById("loadInput").value = ""

loop()

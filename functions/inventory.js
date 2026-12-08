//------------vars------------
var playerInventory = [
    { item: "hand", quantity: 1 },
]
var holdingItem = false
var pressedAnInventoryKey = false

var itemHeldIndex = 0
var itemHeldName = ""
var usedItemIndex = 0
var itemArrIndex = 0

var playerMoney = 10000
var notEnoughMoneyFlash = false
var moneyColour = ""
var fadedMoneyColour = ""
var moneyFlashStartedAt = null

const inventoryKeyboardKeys = [
    "`",
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "0",
    "-",
    "=",
]
var selectedInventorySlotIndex = 1
var pressedInventorySlotKey = false

var pressedMoveSlotKey = false

var firstSlotToMoveIndex = 0
var secondSlotToMoveIndex = 0

var moveFirstSlot = false
var moveSecondSlot = false

//------------functions------------
function showInventory() {
    overlayUI += `
    <div style="
        display: block;
        height: auto;
        max-height: 400px;
        padding: 50px 30px;
        padding-top: 0;
        margin: 50px;
        margin-top: 10px;
        border: 2px solid #c1c1c1;
        background-color: #1100ff99;
        color: white;
    ">
        <h2>Inventory</h2>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); height: min-content; max-height: 390px; overflow: scroll">
            ${playerInventory.map(getInventory).join("")}
        </div>
    </div>`

    if (keys["arrowright"] || keys["arrowleft"]) {
        if (
            keys["arrowright"] &&
            !pressedInventorySlotKey &&
            selectedInventorySlotIndex !== playerInventory.length - 1
        ) {
            selectedInventorySlotIndex++
            pressedInventorySlotKey = true
        }
        if (
            keys["arrowleft"] &&
            !pressedInventorySlotKey &&
            selectedInventorySlotIndex !== 1
        ) {
            selectedInventorySlotIndex--
            pressedInventorySlotKey = true
        }
    } else {
        pressedInventorySlotKey = false
    }

    if (keys["enter"] && playerInventory.length > 2) {
        if (!pressedMoveSlotKey && !moveFirstSlot) {
            firstSlotToMoveIndex = selectedInventorySlotIndex
            moveFirstSlot = true
            pressedMoveSlotKey = true
        }
        if (!pressedMoveSlotKey && !moveSecondSlot) {
            secondSlotToMoveIndex = selectedInventorySlotIndex
            moveSecondSlot = true
            pressedMoveSlotKey = true
        }
    } else {
        pressedMoveSlotKey = false
    }

    if (playerInventory.length === 2) {
        selectedInventorySlotIndex = 1
    }

    if (moveFirstSlot && moveSecondSlot) {
        let firstSlotItem = playerInventory[firstSlotToMoveIndex]
        let secondSlotItem = playerInventory[secondSlotToMoveIndex]

        playerInventory.splice(firstSlotToMoveIndex, 1, secondSlotItem)
        playerInventory.splice(secondSlotToMoveIndex, 1, firstSlotItem)

        moveFirstSlot = false
        moveSecondSlot = false
    }
}

function getInventory(inventoryItem, inventoryIndex) {
    if (inventoryItem.item !== "hand")
        if (inventoryIndex === selectedInventorySlotIndex) {
            return `
            <p
                style="text-align: center; border: 3px solid #ffff22; width: 60px; height: 60px; align-content: center"
            >
                <b>${inventoryItem.item}</b>
                <br/><br/>
                ${inventoryItem.quantity}
            </p>`
        } else if (inventoryIndex <= inventoryKeyboardKeys.length - 1) {
            return `
            <p
                style="text-align: center; width: 60px; height: 60px; border: 2px ridge gray; align-content: center"
            >
                <b>${inventoryItem.item}</b>
                <br/><br/>
                ${inventoryItem.quantity}
            </p>`
        } else {
            return `
            <p
                style="text-align: center; width: 60px; height: 60px; align-content: center"
            >
                <b>${inventoryItem.item}</b>
                <br/><br/>
                ${inventoryItem.quantity}
            </p>`
        }
}

function addToPlayerInventory(
    itemToAdd,
    quantityToAdd,
    itemToAddId,
    itemToAddPrice,
    storeName,
) {
    const thisStore = stores[storeName]

    if (playerMoney >= itemToAddPrice && playerInventory.length < 16) {
        const targetItem = playerInventory.find(
            (product) => product.item === itemToAdd
        )
        if (targetItem) {
            targetItem.quantity += quantityToAdd
            playerMoney -= parseFloat(itemToAddPrice)
            playerMoney.toFixed(2)

            valuateItems()
        } else {
            playerInventory.push({ item: itemToAdd, quantity: quantityToAdd })
            playerMoney -= parseFloat(itemToAddPrice)
            playerMoney.toFixed(2)

            valuateItems()
        }

        let storeItemIndex = thisStore.sellingItems.findIndex(
            (storeItem) => storeItem.productId === itemToAddId
        )

        if (storeItemIndex > -1) {
            thisStore.sellingItems.splice(storeItemIndex, 1, {
                item: "",
                NaN,
                quantity: "out of stock!",
            })
        }
    } else {
        if (!notEnoughMoneyFlash) {
            notEnoughMoneyFlash = true
            moneyFlashStartedAt = Date.now()
        }
    }
}

function holdItem() {
    for (let i = 0; i < inventoryKeyboardKeys.length; i++) {
        itemArrIndex = Number(i) // the index of the key in the array eg "-" = index 11
        if (keys[inventoryKeyboardKeys[i]] && Number(i) in playerInventory) {
            itemHeldIndex = itemArrIndex
            itemHeldName = playerInventory[itemHeldIndex]
        }
    }
}

function displayHeldItem() {
    if (itemHeldIndex in playerInventory) {
        if (itemHeldIndex == 0) {
            if (!fadeHeldDisplay) {
                overlayUI += `
                <p style="
                    position: absolute;
                    left: 10px;
                    top: -5px;
                    color: #ffffff;
                    ">
                    ${playerInventory[itemHeldIndex].item}
                </p>
            `
            } else {
                overlayUI += `
                <p style="
                    position: absolute;
                    left: 10px;
                    top: -5px;
                    color: #ffffff4d;
                    ">
                    ${playerInventory[itemHeldIndex].item}
                </p>
            `
            }
        } else {
            if (!fadeHeldDisplay) {
                overlayUI += `
                <p style="
                    position: absolute;
                    left: 10px;
                    top: -5px;
                    color: #ffffff;
                ">
                    ${playerInventory[itemHeldIndex].item}: ${playerInventory[itemHeldIndex].quantity}
                </p>
            `
            } else {
                overlayUI += `
                <p style="
                    position: absolute;
                    left: 10px;
                    top: -5px;
                    color: #ffffff4d;
                ">
                    ${playerInventory[itemHeldIndex].item}: ${playerInventory[itemHeldIndex].quantity}
                </p>
            `
            }
        }
    }

    if (!(itemHeldIndex in playerInventory)) {
        itemHeldIndex = 0
    }
}

function displayMoney() {
    moneyColour = "#ffff00"

    if (notEnoughMoneyFlash) {
        const elapsed = Date.now() - moneyFlashStartedAt
        if (elapsed < 1500) {
            if (Math.floor(elapsed / 500) % 2 === 0) {
                moneyColour = "#ff0000"
            } else {
                moneyColour = "#ffff00"
            }
        } else {
            notEnoughMoneyFlash = false
            moneyFlashStartedAt = null
        }
    }

    if (moneyColour === "#ff0000") {
        fadedMoneyColour = "#ff00004d"
    } else {
        fadedMoneyColour = "#ffff004d"
    }

    setOverlayDisplayMoney()
}

function setOverlayDisplayMoney() {
    if (!fadeHeldDisplay) {
        overlayUI += `<p style="
                position: absolute;
                left: 10px;
                top: 10px;
                color: ${moneyColour};
            ">
                ₼${parseFloat(playerMoney).toFixed(2)}
        </p>`
    } else {
        overlayUI += `<p style="
                position: absolute;
                left: 10px;
                top: 10px;
                color: ${fadedMoneyColour};
            ">
                ₼${parseFloat(playerMoney).toFixed(2)}
            </p>`
    }
}

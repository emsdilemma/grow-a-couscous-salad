//------------vars------------
var merchantInteracted = false
var merchantOpened = false

var merchantGUI = [
    {
        price: 0,
        multiplier: 0.18,
        item: "potatoes",
        quantity: 0,
        sellButtonColour: "#70d6fb",
    },
    {
        price: 0,
        multiplier: 0.21,
        item: "garlic",
        quantity: 0,
        sellButtonColour: "#70d6fb",
    },
    {
        price: 0,
        multiplier: 0.16,
        item: "ginger",
        quantity: 0,
        sellButtonColour: "#70d6fb",
    },
    {
        price: 0,
        multiplier: 0.42,
        item: "asparagus",
        quantity: 0,
        sellButtonColour: "#70d6fb",
    },
]

var lastTimeChecked = 0
var merchantRejectIndex = undefined
var merchantFlashStartedAt = 0

//------------functions------------
function collidedWithMerchant() {
    if (keys["e"]) {
        if (!merchantInteracted) {
            merchantInteracted = true
            merchantOpened = !merchantOpened
        }
    } else {
        merchantInteracted = false
    }
}

function renderMerchant() {
    overlayUI += `
        <div style="
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            height: min-content;
            max-height: 390px;
            overflow: hidden;
            margin: 50px;
            border: 2px solid #ffff22;
            background-color: #6b8071;
            padding: 20px;
            gap: 10px;
        ">
            <h2 style="
                font-size: 25px;
                border: 2px groove #ff0022;
                padding: 10px;
                margin: 0;
                display: flex;
                align-items: center;
                grid-column: span 2;
                color: white;
            ">
                Merchant
            </h2>
            ${merchantGUI.map(getInventoryForMerchant).join("")}
        </div>`
}

function getInventoryForMerchant(merchantGUI, index) {
    return `<p style="
        text-align: center;
        height: auto;
        color: white;
        display: grid;
        grid-template-columns: subgrid;
        align-content: space-between
    ">
        <b>${merchantGUI.item}</b>
        <br/>
        <span style="font-size: 12px;">
            ₼${merchantGUI.price} ea.
        </span>
        <br/>
        <button onClick="sellItem('${merchantGUI.item}', '${merchantGUI.price}', '${merchantGUI.quantity}', '${index}')" style="height: 25px; background-color: ${merchantGUI.sellButtonColour}">Sell</button>
    </p>`
}

function sellItem(itemToSell, priceOffered, numberToSell, merchantIndex) {
    if (merchantRejectIndex !== undefined) {
        merchantGUI[merchantRejectIndex].sellButtonColour = "#70d6fb"
    }
    merchantRejectIndex = undefined

    if (
        playerInventory.find((items) => items.item === itemToSell) &&
        playerInventory >= numberToSell
    ) {
        playerMoney += parseFloat(priceOffered)
        playerMoney.toFixed(2)

        let itemToSellIndex = playerInventory.findIndex(
            (items) => items.item === itemToSell
        )
        if (itemToSellIndex) {
            if (playerInventory[itemToSellIndex].quantity > 1) {
                playerInventory[itemToSellIndex].quantity--
            } else {
                playerInventory.splice(itemToSellIndex, 1)
            }
        }
    } else {
        merchantRejectIndex = Number(merchantIndex)
        merchantFlashStartedAt = Date.now()
    }
}

function changeMerchantButtonColour() {
    if (merchantRejectIndex !== undefined) {
        const elapsed = Date.now() - merchantFlashStartedAt
        if (elapsed < 1500) {
            if (Math.floor(elapsed / 500) % 2 === 0) {
                merchantGUI[merchantRejectIndex].sellButtonColour = "#ff0000"
            } else {
                merchantGUI[merchantRejectIndex].sellButtonColour = "#70d6fb"
            }
        } else {
            merchantGUI[merchantRejectIndex].sellButtonColour = "#70d6fb"

            merchantRejectIndex = undefined
            merchantFlashStartedAt = null
        }
    }
}

function valuateItems() {
    if (lastTimeChecked === 0 || baseTime - lastTimeChecked === 50) {
        lastTimeChecked = baseTime
        for (let i = 0; i < merchantGUI.length; i++) {
            let randBasePrice = 0.0
            while (randBasePrice < 0.1) {
                randBasePrice =
                    Math.floor(Math.random() * 10) * merchantGUI[i].multiplier
            }
            merchantGUI[i].price = parseFloat(randBasePrice.toFixed(2))

            let numberToSell = 0
            while (numberToSell === 0) {
                numberToSell = Math.floor(Math.random() * 8)
            }
            merchantGUI[i].quantity = numberToSell
        }
    }
}

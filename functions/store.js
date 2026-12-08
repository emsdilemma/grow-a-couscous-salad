//------------vars------------
var interactionPressed = false

var universalProductIds = 0

var store1Stocked = false
var store2Stocked = false

var thisStore = ""

// init stores
var stores = {
    store1: {
        stockingItems: ["potatoes", "garlic"],
        sellingItems: [],
        stocked: false,
        emptyShelves: 0,
        stockedNotif: false,
        opened: false,
    },
    store2: {
        stockingItems: ["ginger", "asparagus"],
        sellingItems: [],
        stocked: false,
        emptyShelves: 0,
        stockedNotif: false,
        opened: false,
    }
}

//------------functions------------
function collidedWithStore(thisStore) {
    if (keys.e || (thisStore.opened && keys.escape)) {
        if (!interactionPressed) {
            interactionPressed = true
            thisStore.opened = !thisStore.opened
        }
    } else {
        interactionPressed = false
    }
}

function renderStore() {
    const storeName = currentCollidedPlace.type
    thisStore = stores[storeName]
    const thisStoreItems = thisStore.sellingItems

    overlayUI += `
        <div style="
            width:500px; justify-content: center; display: flex;">
            <div style="
                width: 300px;
                height: auto;
                border: 1px solid red;
                color: white;
                background-color: #7a7a7a;
                text-align: center;
                padding: 15px 10px;
            ">
                <h2 style="text-align: center; font-size: 30px; margin: 10px 0;">Store</h2>
                <div style="
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    grid-template-rows: repeat(3, auto);
                ">
                    ${thisStoreItems
                        .map((item) => getAllItems(item, storeName))
                        .join("")}
                </div>
            </div>
        </div>
        `
}

function getAllItems(item, storeName) {
    if (item.quantity != "out of stock!") {
        return `
            <div style="display: grid; grid-template-rows: subgrid; grid-row: span 3">
                <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; margin-bottom: 10px;">
                    <h2 style="margin-top: 10px; margin-bottom: 5px; font-size: 15px;">${item.item}</h2>
                    <hr style="margin: 0 3px; width: 15px;"/>
                    <small style="align-content: end; position: relative; top: 5px; font-size: 10px;">${item.quantity}</small>
                </div>
                <p style="margin-top: 0;">₼${parseFloat(item.price).toFixed(2)}</p>
                <button
                    style="background-color: #0cbb00; color: white"
                    onclick="addToPlayerInventory('${item.item}', ${item.quantity}, ${item.productId}, ${item.price}, '${storeName}')"
                >
                    buy
                </button>
            </div>
        `
    } else {
        return `
            <div style="display: grid; grid-template-rows: subgrid; grid-row: span 3">
                <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; margin-bottom: 10px;">
                    <h2 style="margin-top: 10px; margin-bottom: 5px; font-size: 15px;">${item.item}</h2>
                    <small style="align-content: end; position: relative; top: 5px; font-size: 15px;">${item.quantity}</small>
                </div>
                <p style="margin-top: 0;"></p>
                <button
                    style="background-color: #1f0019; color: white; font-size: 12px; padding: 4px;"
                >
                    check back later
                </button>
            </div>
        `
    }
}

function stockStore() {
    stockStorePushNewItems(stores.store1)
    stockStorePushNewItems(stores.store2)
}

function stockStorePushNewItems(thisStore) {
    for (let i = 0; i < thisStore.stockingItems.length; i++) {
        if (thisStore.sellingItems.length === 0) {
            thisStore.emptyShelves++
        }
    }

    var probabilityStockStore = Math.random()
    var thisStoreEmptyIndex = thisStore.sellingItems.findIndex(product => product.item === "")

    if ((probabilityStockStore <= 0.13 && thisStoreEmptyIndex >= 0)) {
        thisStore.sellingItems.splice(thisStoreEmptyIndex, 1, {
            item: thisStore.stockingItems[Math.floor(Math.random() * thisStore.stockingItems.length)],
            price: Math.floor(Math.random() * 500) / 100,
            quantity: Math.floor(Math.random() * 9) + 1,
            productId: universalProductIds
        })
        universalProductIds++

        thisStore.stocked = true
    }
    else if (thisStore.sellingItems.length <= 5 && probabilityStockStore <= 0.3){
        thisStore.sellingItems.push({
            item: thisStore.stockingItems[Math.floor(Math.random() * thisStore.stockingItems.length)],
            price: Math.floor(Math.random() * 500) / 100,
            quantity: Math.floor(Math.random() * 9) + 1,
            productId: universalProductIds
        })
        universalProductIds++

        thisStore.stocked = true
    }
    else {
        thisStoreEmptyIndex = -1
        thisStore.stocked = false
    }
}
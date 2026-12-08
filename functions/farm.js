//------------vars------------
var planted = false
var inFarm = false

var cropColourIndex = ""
var crop = ""

const cropColours = [
    { crop: "potatoes", colour: "#ffff55" },
    { crop: "garlic", colour: "#f8ffde" },
    { crop: "ginger", colour: "#ff3636" },
    { crop: "asparagus", colour: "#00ff00" },
]

var heldItemName = ""

var selectedFarmID = 0

//------------functions------------
function collidedWithFarm() {
    inFarm = true
    if (keys.e) {
        if (
            !planted && // planting toggle
            currentCollidedPlace.plantedTime === null && // check NO crop on current farm
            itemHeldIndex !== 0 && // item held is NOT hand
            cropColours.find((item) => item.crop === playerInventory[itemHeldIndex].item)
        ) {
            planted = !planted
            currentCollidedPlace.plantedTime = [day, hour, minute]
            currentCollidedPlace.growStage = 0

            heldItemName = playerInventory[itemHeldIndex].item
            crop = cropColours.find((item) => item.crop === heldItemName)

            if (crop) {
                currentCollidedPlace.colour = crop.colour + "22"
                currentCollidedPlace.plantedCrop = heldItemName
            }

            // remove item if quantity === 0
            if (playerInventory[itemHeldIndex]) {
                if (
                    playerInventory[itemHeldIndex].quantity === 1 &&
                    playerInventory[itemHeldIndex].item != "hand"
                ) {
                    playerInventory.splice(itemHeldIndex, 1)
                    itemHeldIndex--
                } else if (
                    playerInventory[itemHeldIndex].quantity >= 1 &&
                    planted
                ) {
                    playerInventory[itemHeldIndex].quantity =
                        playerInventory[itemHeldIndex].quantity - 1
                }
            }
        } else if (!planted && currentCollidedPlace.plantedTime !== null) {
            planted = !planted
            harvestFarms(currentCollidedPlace, currentCollidedPlace.growStage)
        }
    } else {
        planted = false
        //debugBar.textContent = JSON.stringify(playerInventory)
    }
}

function growFarms() {
    for (let i = 0; i < places.length; i++) {
        const currentFarm = places[i]

        if (
            currentFarm.type === "farm" &&
            Array.isArray(currentFarm.plantedTime)
        ) {
            const basePlantedTime =
                currentFarm.plantedTime[0] * 24 * 60 +
                currentFarm.plantedTime[1] * 60 +
                currentFarm.plantedTime[2]

            //console.log(currentFarm.growTimeVariance)
            const deltaPlantedTime = baseTime - basePlantedTime
            if (
                deltaPlantedTime === 5 + currentFarm.growTimeVariance[0] &&
                !currentFarm.passed0
            ) {
                currentFarm.growStage = 0
                currentFarm.passedStages[0] = true
            } else if (
                deltaPlantedTime === 20 + currentFarm.growTimeVariance[1] &&
                !currentFarm.passed1
            ) {
                currentFarm.growStage = 1
                currentFarm.passedStages[1] = true
            } else if (
                deltaPlantedTime === 35 + currentFarm.growTimeVariance[2] &&
                !currentFarm.passed2
            ) {
                currentFarm.growStage = 2
                currentFarm.passedStages[2] = true
            } else if (
                deltaPlantedTime === 50 + currentFarm.growTimeVariance[3] &&
                !currentFarm.passed3
            ) {
                currentFarm.growStage = 3
                currentFarm.passedStages[3] = true
            } else if (
                deltaPlantedTime === 100 + currentFarm.growTimeVariance[4] &&
                !currentFarm.passed4
            ) {
                currentFarm.growStage = 4
                currentFarm.passedStages[4] = true
            }
            //console.log(currentFarm.growStage)

            thisFarmColour = currentFarm.colour

            thisFarmColourAlpha = growthAlphas[currentFarm.growStage]
            thisFarmColour = thisFarmColour.slice(0, 7) + thisFarmColourAlpha

            currentFarm.colour = thisFarmColour
        }
    }
}

function harvestFarms(thisFarmToHarvest, thisFarmGrowStage) {
    chance = Math.random()
    if (thisFarmGrowStage === 0) {
        if (chance <= 0.05) {
            harvestNCrops(1, thisFarmToHarvest.plantedCrop)
        }
    }
    if (thisFarmGrowStage === 1) {
        if (chance <= 0.08) {
            harvestNCrops(1, thisFarmToHarvest.plantedCrop)
        }
    }
    if (thisFarmGrowStage === 2) {
        if (chance <= 0.30) {
            harvestNCrops(1, thisFarmToHarvest.plantedCrop)
        }
    }
    if (thisFarmGrowStage === 3) {
        if (chance <= 0.60) {
            harvestNCrops(1, thisFarmToHarvest.plantedCrop)
        }
    }
    if (thisFarmGrowStage === 4) {
        if (chance <= 0.25) {
            harvestNCrops(1, thisFarmToHarvest.plantedCrop)
        }
        if (0.25 > chance && chance <= 0.75) {
            harvestNCrops(4, thisFarmToHarvest.plantedCrop)
        }
        if (0.75 > chance && chance <= 0.85) {
            harvestNCrops(6, thisFarmToHarvest.plantedCrop)
        }
        if (chance > 0.85) {
            harvestNCrops(8, thisFarmToHarvest.plantedCrop)
        }
    }
    
    resetFarmMetadata(thisFarmToHarvest)
}

function harvestNCrops(n, cropToAdd) {
    let foundSlot = playerInventory.find(slot => slot.item === cropToAdd)
    if (foundSlot && playerInventory.length < 16) {
        foundSlot.quantity += n
    }
    else {
        playerInventory.push({item: cropToAdd, quantity: n})
    }
}

function resetFarmMetadata(thisFarmToHarvest) {
    // reset farm
    thisFarmToHarvest.colour = "#880000"
    delete thisFarmToHarvest.plantedCrop
    thisFarmToHarvest.plantedTime = null
    thisFarmToHarvest.growStage = 0
    thisFarmToHarvest.passedStages = [
        false,
        false,
        false,
        false,
        false,
    ]

    let growTimeVarianceArr = []
    let k = 0
    while (k < 5) {
        growTimeVarianceArr.push(Math.floor(Math.random() * 10))
        k++
    }

    thisFarmToHarvest.growTimeVariance = growTimeVarianceArr
}
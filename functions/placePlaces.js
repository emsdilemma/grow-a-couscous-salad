//------------vars------------
const placesTemplate = [
    {
        type: "store1",
        colour: "#008800",
        x: 220,
        y: 240,
        width: 80,
        height: 60,
    },
    {
        type: "farm",
        colour: "#880000",
        x: 140,
        y: 0,
        width: 30,
        height: 30,
    },
    {
        type: "character",
        colour: "#1100ff",
        x: 340,
        y: 90,
        width: 30,
        height: 30,
    },
    {
        type: "clockTower",
        colour: "#fbff00",
        x: 440,
        y: 240,
        width: 60,
        height: 60,
    },
    {
        type: "merchant",
        colour: "#ff8400",
        x: 0,
        y: 440,
        width: 40,
        height: 40,
    },
    {
        type: "store2",
        colour: "#008800",
        x: 380,
        y: 440,
        width: 100,
        height: 50,
    },
]

const walls = [
    {
        type: "wall",
        colour: "#0088ff",
        width: 20,
        height: 5,
        x: 220,
        y: 235,
    },
    {
        type: "wall",
        colour:"#0088ff",
        width: 20,
        height: 5,
        x: 280,
        y: 235,
    },
    {
        type: "wall",
        colour: "#0088ff",
        width: 80,
        height: 5,
        x: 220,
        y: 300,
    },
    {
        type: "wall",
        colour: "#0088ff",
        width: 5,
        height: 70,
        x: 300,
        y: 235,
    },
    {
        type: "wall",
        colour: "#0088ff",
        width: 5,
        height: 70,
        x: 215,
        y: 235,
    },
    {
        type: "wall",
        color: "#0088ff",
        width: 15,
        height: 5,
        x: 385,
        y: 435,
    },
    {
        type: "wall",
        color: "#0088ff",
        width: 40,
        height: 5,
        x: 440,
        y: 435,
    },
    {
        type: "wall",
        colour: "#0088ff",
        width: 5,
        height: 60,
        x: 380,
        y: 435,
    },
    {
        type: "wall",
        colour: "#0088ff",
        width: 95,
        height: 5,
        x: 385,
        y: 490,
    },
    {
        type: "wall",
        colour: "#0088ff",
        width: 5,
        height: 60,
        x: 480,
        y: 435,
    }
]

var places = []

var numPlaces = 0
var numFarms = 0

var placedPlaces = false

//------------functions------------
function placePlaces() {
    // add non-farm places
    for (let i = 0; i < placesTemplate.length; i++) {
        if (placesTemplate[i].type !== "farm") {
            let thisPlaceAdding = placesTemplate[i]

            places.push({ ...thisPlaceAdding })

            numPlaces++
        }
    }

    // add walls
    for (let i = 0; i < walls.length; i++) {
        places.push(walls[i])
    }

    // farm
    let farmCurrentY = placesTemplate[1].y
    for (i = 1; i <= 3; i++) {
        // 2 rows
        let farmCurrentX = placesTemplate[1].x
        for (j = 1; j <= 12; j++) {
            // of 12 columns
            let growTimeVarianceArr = []

            let k = 0
            while (k < 5) {
                growTimeVarianceArr.push(Math.floor(Math.random() * 10))
                k++
            }
            places.push({
                ...JSON.parse(JSON.stringify(placesTemplate[1])),
                x: farmCurrentX,
                y: farmCurrentY,
                farmId: numFarms,
                plantedTime: null,
                growStage: 0,
                passedStages: [false, false, false, false, false],
                growTimeVariance: growTimeVarianceArr,
            })
            farmCurrentX += placesTemplate[1].width
            numFarms += 1
        }
        farmCurrentY += placesTemplate[1].height
    }
    numPlaces++

    placedPlaces = true
}

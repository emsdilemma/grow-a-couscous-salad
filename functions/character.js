//------------vars------------
var interactionPressed = false
var dialogueOpened = false
var selectedDialogueOption = 0

// init GUI
const characterGUI = [
    {
        author: "emma",
        dialogue: [
            `Press e inside the clock tower to see what time it is!
            <br/><br/>
            It can help you plan your crops and track how long they've been growing.`,
            `The clock tower counts in days, hours, and minutes.`,
            `The store regularly restocks. Make sure to check it from time to time for new crops to grow!`,
            `Harvest only when your crops are fully grown! This ensures your yield is the highest and guarantees you will have a harvest.`,
            `Harvesting before a crop is fully grown <i>is</i> possible - but you risk not getting anything at all.
            <br/><br/>
            There is only 30% chance you will harvest anything between growth stages 1-3.`,
        ],
    },
]

//------------functions------------
function collidedWithCharacter() {
    if (keys.e || (dialogueOpened && keys.escape)) {
        if (!interactionPressed) {
            interactionPressed = true
            dialogueOpened = !dialogueOpened
            if (dialogueOpened) {
                selectedDialogueOption = Math.floor(
                    Math.random() * characterGUI[0].dialogue.length
                )
            }
        }
    } else {
        interactionPressed = false
    }
}

function renderCharacterDialogue(dialogueOption) {
    overlayUI += `
    <div style="border: 0.5px solid white; margin: 50px;">
        <div style="
            border: 2px dashed #350000;
            background-color: white;
            color: black;
            padding: 5px 15%;
            padding-left: 5px;
            padding-top: 0;
        ">
            <h2>${characterGUI[0].author}</h2>
            <p>${characterGUI[0].dialogue[dialogueOption]}</p>
        </div>
    </div>
    `
}

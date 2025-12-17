import Renderer from './renderer.js'
import GameController from './game_controller.js'

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const modeSel = document.getElementById('mode');
const sidenoteLbl = document.getElementById('sidenote');
const firstCheckBox = document.getElementById('first');
const firstLabel = document.getElementById('firstLbl');
const sidenoteTgl = document.getElementById('sidenoteToggle');

const resTimeLbl = document.getElementById("resTimeLbl");
const resTimeVal = document.getElementById("resTimeVal");
const resCountLbl = document.getElementById("resCountLbl");
const resCountVal = document.getElementById("resCountVal");

const renderer = new Renderer(boardEl, statusEl);
const controller = new GameController(modeSel, resetBtn, renderer, firstCheckBox);

modeSel.addEventListener("change", () => {
    refreshSideNote()
    handleCheckbox()
    handleResults()
    handlePageTitle()
});

sidenoteTgl.addEventListener("click", () => {
    toogleSidenote()
});

function toogleSidenote() {
    if (sidenoteTgl.innerHTML == "hide sidenote") {
        sidenoteLbl.style.display = "none"
        sidenoteTgl.innerHTML = "show sidenote"
    } else {
        sidenoteLbl.style.display = "block"
        sidenoteTgl.innerHTML = "hide sidenote"
    }
}


function handleResults() {
    if (typeof modeSel.value === "string" && modeSel.value.startsWith('heuristic')) {
        resTimeLbl.style.display = "block";
        resTimeVal.style.display = "block";
        resCountLbl.style.display = "block";
        resCountVal.style.display = "block";

        resTimeVal.textContent = "-";
        resCountVal.textContent = "-";
    } else {
        resTimeLbl.style.display = "none";
        resTimeVal.style.display = "none";
        resCountLbl.style.display = "none";
        resCountVal.style.display = "none";
    }
}

function handleCheckbox() {
    if (modeSel.value == "local") {
        firstLabel.style.innerText = "Red First:"
    } else {
        firstLabel.style.innerText = "Play First:"
    }
}

function refreshSideNote() {
    const mode = modeSel.value;

    switch (mode) {
        case "local":
            sidenoteLbl.innerHTML = `
            Two human players take turns on the same board.
            A simple, classic 1v1 Connect Four match — no AI involved.
        `;
            break;

        case "random":
            sidenoteLbl.innerHTML = `
            This bot selects a random column every turn.
            No strategy, no planning — just pure chaos.
            It might win occasionally, but only by luck.
        `;
            break;

        case "heuristic1":
            sidenoteLbl.innerHTML = `
            The AI only evaluates the current move.
            It reacts to immediate wins or losses,
            but has no memory and no planning ahead.
            Think of it as a complete beginner.
        `;
            break;

        case "heuristic2":
            sidenoteLbl.innerHTML = `
            This AI looks one turn ahead.
            It can block obvious threats and avoid instant losses,
            but still fails to understand long-term consequences.
            A cautious yet short-sighted opponent.
        `;
            break;

        case "heuristic3":
            sidenoteLbl.innerHTML = `
            The AI now plans several moves ahead.
            It can spot simple traps, create basic setups,
            and punish careless plays.
            This level already feels noticeably more human.
        `;
            break;

        case "heuristic4":
            sidenoteLbl.innerHTML = `
            This is where things get serious.
            Using Alpha-Beta Pruning, the AI searches deeper
            while staying efficient.
            It can anticipate winning or losing positions
            multiple turns in advance.
        `;
            break;

        case "heuristic5":
            sidenoteLbl.innerHTML = `
            A true strategic thinker.
            The AI explores thousands of future positions,
            balancing offense and defense intelligently.
            Small mistakes will quickly be punished.
        `;
            break;

        case "heuristic6":
            sidenoteLbl.innerHTML = `
            This version plays with near-perfect precision.
            It understands complex traps, delayed threats,
            and long-term positional advantages.
            Beating it requires patience and accuracy.
        `;
            break;

        case "heuristic7":
            sidenoteLbl.innerHTML = `
            An expert-level opponent.
            The AI sees most critical positions
            and rarely makes tactical mistakes.
            Only strong, well-planned play can challenge it.
        `;
            break;

        case "heuristic8":
            sidenoteLbl.innerHTML = `
            Almost flawless gameplay.
            This AI anticipates deep combinations,
            neutralizes traps before they appear,
            and forces winning lines with precision.
            Very few players can beat this level.
        `;
            break;

        case "heuristic9":
            sidenoteLbl.innerHTML = `
            The ultimate challenge.
            This AI plays at a near-solved level,
            combining deep search, optimal pruning,
            and refined evaluation.
            If you beat it consistently, you’ve mastered Connect Four.
        `;
            break;

        default:
            sidenoteLbl.innerHTML = "";
            break;
    }

}

function handlePageTitle() {
    let pageTitle = document.getElementById("pageTitle")
    if (modeSel.value.startsWith("heuristic")) {
        pageTitle.innerText = "C4 - " + "Depth " + modeSel.value[9]
    } else {
        pageTitle.innerText = "C4 - " + capitalizeFirstLetter(modeSel.value)
    }
}

function capitalizeFirstLetter(val) {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

refreshSideNote()
handleResults()
handlePageTitle()
controller.playFirstMove()
handleCheckbox()
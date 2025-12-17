import Connect4 from "./game.js";

const worker = new Worker(
    new URL("./agent/agent.worker.js", import.meta.url),
    { type: "module" }
);

export default class GameController {
    constructor(modeSel, resetBtn, renderer, firstCheckBox, alphaBetaCheckbox) {
        this.modeSel = modeSel;
        this.resetBtn = resetBtn;
        this.renderer = renderer;
        this.firstCheckBox = firstCheckBox;
        this.alphaBetaCheckbox = alphaBetaCheckbox;

        this.game = new Connect4();
        this.mode = modeSel.value;
        this.isHumanTurn = true;
        this.isIAFirstMove = false;

        this.renderer.createBoard(
            this.game.rows,
            this.game.cols,
            col => this.handleMove(col)
        );

        this.renderer.updateBoard(this.game.board);
        this.renderer.setStatus(
            this.mode === "local" ? "Player Red's turn" : "Your turn"
        );

        this.resetBtn.addEventListener("click", () => this.reset());
        this.modeSel.addEventListener("change", () => this.changeMode());
        this.firstCheckBox.addEventListener("change", () => this.reset());
    }

    handleMove(col) {
        if (this.game.gameOver || !this.isHumanTurn) return;

        if (!this.isIAFirstMove) {
            const result = this.game.playMove(col);
            if (!result) return;

            this.renderer.updateBoard(this.game.board);

            if (result.winner) {
                this.renderer.setStatus(
                    this.mode === "local"
                        ? `Player ${this.game.currentPlayer === 1 ? "Red" : "Yellow"} wins!`
                        : this.game.currentPlayer === 1
                            ? "You won!"
                            : "AI wins!"
                );
                this.renderer.highlightWin(result.cells);
                return;
            }

            if (this._getValidMoves().length === 0) {
                this.renderer.highlightDraw();
                this.renderer.setStatus("Draw!");
                return;
            }
        }

        this.isIAFirstMove = false;

        if (this.mode === "local") {
            this.renderer.setStatus(
                `Player ${this.game.currentPlayer === 1 ? "Red" : "Yellow"}'s turn`
            );
            return;
        }

        if (this.game.currentPlayer !== 2) {
            this.renderer.setStatus("Your turn");
            return;
        }

        this.isHumanTurn = false;
        this.renderer.setStatus("AI is thinking...");

        if (this.mode === "random") {
            setTimeout(() => this.randomAIMove(), 200);
            return;
        }

        if (this.mode.startsWith("heuristic")) {
            const depth = Number(this.mode.replace("heuristic", ""));
            this.heuristicAlgorithm(depth);
        }
    }

    randomAIMove() {
        const validCols = this._getValidMoves();
        const col = validCols[Math.floor(Math.random() * validCols.length)];
        this.isHumanTurn = true;
        this.handleMove(col);
    }

    async heuristicAlgorithm(depth) {
        const boardFormatted = this._getFormatedBoardForAPI();
        const validMoves = this._getValidMoves();
        const alphaBeta = this.alphaBetaCheckbox?.checked ?? true;

        const data = await new Promise(resolve => {
            const handler = e => resolve(e.data);

            worker.addEventListener("message", handler, { once: true });

            worker.postMessage({
                board: boardFormatted,
                validMoves,
                depth,
                alphaBeta
            });
        });

        const { move, resTime, resCount } = data;

        this.renderer.updateRes(resTime / 1000, resCount);

        this.isHumanTurn = true;
        this.handleMove(move);
    }


    _getFormatedBoardForAPI() {
        return this.game.board.map(row =>
            row.map(cell =>
                cell === 1 ? "X" : cell === 2 ? "O" : " "
            )
        );
    }

    _getValidMoves() {
        return this.game.board[0]
            .map((v, i) => (v === 0 ? i : null))
            .filter(v => v !== null);
    }

    reset() {
        this.game.reset();
        this.renderer.updateBoard(this.game.board);
        this.renderer.setStatus(
            this.mode === "local" ? "Player Red's turn" : "Your turn"
        );

        document.getElementById("resTimeVal").textContent = "-";
        document.getElementById("resCountVal").textContent = "-";

        this.playFirstMove();
    }

    changeMode() {
        this.mode = this.modeSel.value;
        this.reset();
    }

    playFirstMove() {
        if (this.firstCheckBox.checked) return;

        this.game.currentPlayer = 2;
        this.isIAFirstMove = true;
        this.handleMove(0);
    }
}

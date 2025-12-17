const AI = "O";
const HUMAN = "X";

export class HeuristicAgent {
    constructor() {
        this.simulatedMoves = 0;
    }

    getNextOpenRow(board, col, ROWS) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][col] === " ") return r;
        }
        return null;
    }

    isWinningMove(board, piece) {
        const ROWS = board.length;
        const COLUMNS = board[0].length;

        for (let r = 0; r < ROWS; r++)
            for (let c = 0; c < COLUMNS - 3; c++)
                if ([0, 1, 2, 3].every(i => board[r][c + i] === piece)) return true;

        for (let r = 0; r < ROWS - 3; r++)
            for (let c = 0; c < COLUMNS; c++)
                if ([0, 1, 2, 3].every(i => board[r + i][c] === piece)) return true;

        for (let r = 0; r < ROWS - 3; r++)
            for (let c = 0; c < COLUMNS - 3; c++)
                if ([0, 1, 2, 3].every(i => board[r + i][c + i] === piece)) return true;

        for (let r = 3; r < ROWS; r++)
            for (let c = 0; c < COLUMNS - 3; c++)
                if ([0, 1, 2, 3].every(i => board[r - i][c + i] === piece)) return true;

        return false;
    }

    simulateMove(board, col, piece) {
        this.simulatedMoves++;
        const temp = board.map(r => [...r]);
        const row = this.getNextOpenRow(temp, col, board.length);
        if (row !== null) temp[row][col] = piece;
        return temp;
    }

    evaluateWindow(window, piece) {
        const opp = piece === AI ? HUMAN : AI;
        const p = window.filter(c => c === piece).length;
        const e = window.filter(c => c === " ").length;
        const o = window.filter(c => c === opp).length;

        if (p === 4) return 10000;
        if (p === 3 && e === 1) return 50;
        if (p === 2 && e === 2) return 5;
        if (o === 3 && e === 1) return -80;
        return 0;
    }

    evaluateBoard(board, piece) {
        let score = 0;
        const ROWS = board.length;
        const COLUMNS = board[0].length;
        const center = Math.floor(COLUMNS / 2);

        for (let r = 0; r < ROWS; r++)
            if (board[r][center] === piece) score += 15;

        for (let r = 0; r < ROWS; r++)
            for (let c = 0; c < COLUMNS - 3; c++)
                score += this.evaluateWindow(board[r].slice(c, c + 4), piece);

        for (let c = 0; c < COLUMNS; c++)
            for (let r = 0; r < ROWS - 3; r++)
                score += this.evaluateWindow(
                    [board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]],
                    piece
                );

        for (let r = 0; r < ROWS - 3; r++)
            for (let c = 0; c < COLUMNS - 3; c++)
                score += this.evaluateWindow(
                    [0, 1, 2, 3].map(i => board[r + i][c + i]),
                    piece
                );

        for (let r = 0; r < ROWS - 3; r++)
            for (let c = 0; c < COLUMNS - 3; c++)
                score += this.evaluateWindow(
                    [0, 1, 2, 3].map(i => board[r + 3 - i][c + i]),
                    piece
                );

        return score;
    }

    minimax(board, validMoves, alpha, beta, depth, maximizing, alphaBeta) {
        if (
            depth === 0 ||
            this.isWinningMove(board, AI) ||
            this.isWinningMove(board, HUMAN)
        ) {
            if (this.isWinningMove(board, AI)) return 1_000_000;
            if (this.isWinningMove(board, HUMAN)) return -1_000_000;
            return this.evaluateBoard(board, AI);
        }

        const order = [3, 2, 4, 1, 5, 0, 6].filter(c => validMoves.includes(c));

        if (maximizing) {
            let best = -Infinity;
            for (const col of order) {
                const b = this.simulateMove(board, col, AI);
                const v = this.minimax(b, this.getValidMoves(b), alpha, beta, depth - 1, false, alphaBeta);
                best = Math.max(best, v);
                if (alphaBeta) {
                    alpha = Math.max(alpha, v);
                    if (beta <= alpha) break;
                }
            }
            return best;
        }

        let best = Infinity;
        for (const col of order) {
            const b = this.simulateMove(board, col, HUMAN);
            const v = this.minimax(b, this.getValidMoves(b), alpha, beta, depth - 1, true, alphaBeta);
            best = Math.min(best, v);
            if (alphaBeta) {
                beta = Math.min(beta, v);
                if (beta <= alpha) break;
            }
        }
        return best;
    }

    play(board, validMoves, depth, alphaBeta) {
        this.simulatedMoves = 0;

        const critical = this.checkCriticMove(
            board,
            board.length,
            board[0].length,
            validMoves,
            AI
        );

        if (critical[0]) {
            return {
                move: critical[1],
                simulatedMoves: this.simulatedMoves
            };
        }

        let bestScore = -Infinity;
        let bestMove = validMoves[Math.floor(Math.random() * validMoves.length)];

        const order = [3, 2, 4, 1, 5, 0, 6].filter(c => validMoves.includes(c));

        for (const col of order) {
            const b = this.simulateMove(board, col, AI);
            const score = this.minimax(
                b,
                this.getValidMoves(b),
                -Infinity,
                Infinity,
                depth - 1,
                false,
                alphaBeta
            );

            if (score > bestScore || (score === bestScore && Math.random() < 0.3)) {
                bestScore = score;
                bestMove = col;
            }
        }

        return {
            move: bestMove,
            simulatedMoves: this.simulatedMoves
        };
    }


    checkCriticMove(board, ROWS, COLUMNS, validMoves, piece) {
        for (let i = 0; i < 2; i++) {
            const winning = validMoves.filter(col => {
                const b = board.map(r => [...r]);
                const r = this.getNextOpenRow(b, col, ROWS);
                if (r === null) return false;
                b[r][col] = piece;
                return this.isWinningMove(b, piece);
            });
            if (winning.length) {
                return [true, winning[Math.floor(Math.random() * winning.length)]];
            }
            piece = piece === AI ? HUMAN : AI;
        }
        return [false, null];
    }

    getValidMoves(board) {
        return board[0]
            .map((cell, i) => (cell === " " ? i : null))
            .filter(i => i !== null);
    }
}

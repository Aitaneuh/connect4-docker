import { HeuristicAgent } from "./agent.js";

self.onmessage = (event) => {
    const { board, validMoves, depth, alphaBeta } = event.data;

    const agent = new HeuristicAgent();
    const start = performance.now();

    const { move, simulatedMoves } =
        agent.play(board, validMoves, depth, alphaBeta);

    self.postMessage({
        move,
        resTime: performance.now() - start,
        resCount: simulatedMoves
    });
};


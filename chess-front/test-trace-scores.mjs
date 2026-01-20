/**
 * TRACE: What score does Nxe5 Nxf7 get during the search?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, generateAllTurns, algebraicToSquare, getMoveFrom, getMoveTo, squareToAlgebraic, searchTurns, applyTurn, undoTurn } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== Tracing Nxe5 Nxf7 evaluation ===\n');

// Position after Nf6 e5
const startPos = new GameState();
startPos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

const f3 = algebraicToSquare('f3');
const e5 = algebraicToSquare('e5');
const f7 = algebraicToSquare('f7');

// Find all turns
const allTurns = generateAllTurns(startPos, WHITE, 2);

// Find specific turns
let nxe5Nxf7 = null;
let d4e4 = null;

for (const turn of allTurns) {
    const str = turnToString(startPos, turn);
    if (str === 'Nxe5 Nxf7') nxe5Nxf7 = turn;
    if (str === 'd4 e4') d4e4 = turn;
}

console.log('Found Nxe5 Nxf7:', !!nxe5Nxf7);
console.log('Found d4 e4:', !!d4e4);

// Now manually evaluate each using the same method as findBestTurn
console.log('\n=== Manual search simulation ===');

function evaluateTurn(state, turn, depth) {
    const undoInfos = applyTurn(state, turn);
    
    // At depth 2, we search opponent's response at depth 1
    // searchTurns is called with depth-1 and returns negative score (for opponent)
    const score = -searchTurns(state, depth - 1, -Infinity, Infinity, -WHITE);
    
    undoTurn(state, turn, undoInfos);
    return score;
}

if (d4e4) {
    clearSearchTables();
    const scoreD4e4 = evaluateTurn(startPos, d4e4, 2);
    console.log('d4 e4 score at depth 2:', scoreD4e4);
}

if (nxe5Nxf7) {
    clearSearchTables();
    const scoreNxe5Nxf7 = evaluateTurn(startPos, nxe5Nxf7, 2);
    console.log('Nxe5 Nxf7 score at depth 2:', scoreNxe5Nxf7);
}

// Let me also check what happens if we search at depth 3
console.log('\n=== Depth 3 search ===');
clearSearchTables();
const bestD3 = findBestTurn(startPos, 3, WHITE);
console.log('Best at depth 3:', turnToString(startPos, bestD3));

/**
 * Manually compare scores for Nxe5 Nxf7 vs d4 e4
 */

import { GameState, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, generateAllTurns, getMoveFrom, getMoveTo, algebraicToSquare, squareToAlgebraic, evalWithHanging, evalForColor, makeMove, findBestTurn } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== Manual score comparison ===\n');

// Step 1: After Nxe5 Nxf7, what's Black's best response at depth 1?
console.log('=== After Nxe5 Nxf7 ===');
const posAfterNxe5Nxf7 = new GameState();
posAfterNxe5Nxf7.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('Position eval (White perspective):', evaluate(posAfterNxe5Nxf7));
console.log('Position eval with hanging (Black perspective):', evalWithHanging(posAfterNxe5Nxf7, BLACK));
console.log('Position eval with hanging (White perspective):', evalWithHanging(posAfterNxe5Nxf7, WHITE));

// What's Black's best at depth 1?
clearSearchTables();
const blackBest1 = findBestTurn(posAfterNxe5Nxf7, 1, BLACK);
console.log('Black best at depth 1:', turnToString(posAfterNxe5Nxf7, blackBest1));

// Apply Black's best move
const posAfterBlack1 = new GameState();
posAfterBlack1.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
if (blackBest1) {
    for (const m of blackBest1) makeMove(posAfterBlack1, m);
}
console.log('After Black responds:');
console.log('  Eval:', evaluate(posAfterBlack1));
console.log('  Eval with hanging (White):', evalWithHanging(posAfterBlack1, WHITE));

// Step 2: After d4 e4, what's Black's best response at depth 1?
console.log('\n=== After d4 e4 ===');
const posAfterD4e4 = new GameState();
posAfterD4e4.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');

console.log('Position eval (White perspective):', evaluate(posAfterD4e4));
console.log('Position eval with hanging (Black perspective):', evalWithHanging(posAfterD4e4, BLACK));
console.log('Position eval with hanging (White perspective):', evalWithHanging(posAfterD4e4, WHITE));

clearSearchTables();
const blackBest2 = findBestTurn(posAfterD4e4, 1, BLACK);
console.log('Black best at depth 1:', turnToString(posAfterD4e4, blackBest2));

const posAfterBlack2 = new GameState();
posAfterBlack2.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
if (blackBest2) {
    for (const m of blackBest2) makeMove(posAfterBlack2, m);
}
console.log('After Black responds:');
console.log('  Eval:', evaluate(posAfterBlack2));
console.log('  Eval with hanging (White):', evalWithHanging(posAfterBlack2, WHITE));

// The key question: what score does each turn get?
console.log('\n=== White scores from depth 2 search ===');
console.log('Nxe5 Nxf7: White searches, finds Black\'s best, returns -Black\'s score');
console.log('  Black\'s best move leads to eval (from Black perspective):', -evalWithHanging(posAfterBlack1, WHITE));
console.log('  So White\'s score = -(-', evalWithHanging(posAfterBlack1, WHITE), ') =', evalWithHanging(posAfterBlack1, WHITE));

console.log('\nd4 e4: White searches, finds Black\'s best, returns -Black\'s score');
console.log('  Black\'s best move leads to eval (from Black perspective):', -evalWithHanging(posAfterBlack2, WHITE));
console.log('  So White\'s score = -(-', evalWithHanging(posAfterBlack2, WHITE), ') =', evalWithHanging(posAfterBlack2, WHITE));

console.log('\n=== CONCLUSION ===');
const scoreNxe5Nxf7 = evalWithHanging(posAfterBlack1, WHITE);
const scoreD4e4 = evalWithHanging(posAfterBlack2, WHITE);
console.log('Score for Nxe5 Nxf7:', scoreNxe5Nxf7);
console.log('Score for d4 e4:', scoreD4e4);
if (scoreNxe5Nxf7 > scoreD4e4) {
    console.log('BUG: Nxe5 Nxf7 should be preferred!');
} else {
    console.log('Engine correctly prefers d4 e4.');
}

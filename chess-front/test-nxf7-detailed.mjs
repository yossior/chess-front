/**
 * TRACE: What is happening after Nxe5 Nxf7?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, generateLegalMoves, squareToAlgebraic, getMoveFrom, getMoveTo, generateAllTurns } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== After Nxe5 Nxf7, what can Black do? ===\n');

// After Nxe5 Nxf7: rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2
// Knight on f7 attacking:
// - King on e8 (must move or be defended)
// - Rook on h8

const posB = new GameState();
posB.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('Position after Nxe5 Nxf7:');
console.log('Knight on f7 attacks e8 (king) and h8 (rook)');
console.log('Black to move - should capture knight or move king?\n');

// Generate all Black turns
const blackTurns = generateAllTurns(posB, BLACK, 2);
console.log('Number of Black turns:', blackTurns.length);

// Find turns that include Kxf7
const turnsWithKxf7 = [];
const turnsWithoutKxf7 = [];
for (const turn of blackTurns) {
    let hasKxf7 = false;
    for (const m of turn) {
        const from = getMoveFrom(m);
        const to = getMoveTo(m);
        const piece = posB.board[from];
        // Check if king captures f7
        const f7 = 21 + 5 + 6*10; // f7
        const e8 = 21 + 4 + 7*10; // e8
        if (to === f7 && from === e8) {
            hasKxf7 = true;
        }
    }
    if (hasKxf7) {
        turnsWithKxf7.push(turn);
    } else {
        turnsWithoutKxf7.push(turn);
    }
}

console.log('Turns with Kxf7:', turnsWithKxf7.length);
console.log('Turns without Kxf7:', turnsWithoutKxf7.length);

// Show some Kxf7 turns
console.log('\nSome Kxf7 turns:');
for (let i = 0; i < Math.min(5, turnsWithKxf7.length); i++) {
    console.log(' ', turnToString(posB, turnsWithKxf7[i]));
}

// Now search - what does engine pick?
clearSearchTables();
const blackBest = findBestTurn(posB, 1);
console.log('\nEngine picks (depth 1):', turnToString(posB, blackBest));

// Does engine pick Kxf7?
let enginePickedKxf7 = false;
for (const m of blackBest) {
    const from = getMoveFrom(m);
    const to = getMoveTo(m);
    const f7 = 21 + 5 + 6*10;
    const e8 = 21 + 4 + 7*10;
    if (to === f7 && from === e8) {
        enginePickedKxf7 = true;
    }
}
console.log('Did engine pick Kxf7?', enginePickedKxf7);

// Evaluate Kxf7 turns
console.log('\n=== Evaluating Kxf7 options ===');
for (let i = 0; i < Math.min(5, turnsWithKxf7.length); i++) {
    const turn = turnsWithKxf7[i];
    const testState = new GameState();
    testState.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
    for (const m of turn) {
        makeMove(testState, m);
    }
    console.log(turnToString(posB, turn), '-> eval:', evaluate(testState));
}

// Evaluate the engine's pick
console.log('\n=== Engine\'s pick ===');
const testState = new GameState();
testState.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
for (const m of blackBest) {
    makeMove(testState, m);
}
console.log(turnToString(posB, blackBest), '-> eval:', evaluate(testState));

// Wait - the engine picked "Ba3 Bxb2" which doesn't deal with fork!
// Is the knight on f7 even in check?
console.log('\n=== Is Black in check? ===');
console.log('King is on e8, knight on f7 attacks e5,g5,d6,h6,d8,h8,e5,g5');
console.log('e8 is NOT attacked by a knight on f7 (knights attack L-shaped)');

// Knight on f7 attacks: e5, g5, d6, h6, d8, h8
// So NO CHECK on e8! But attacks the rook on h8!

console.log('\nKnight on f7 does NOT give check on e8!');
console.log('But it DOES attack the rook on h8.');
console.log('So Black has time to play other moves.');

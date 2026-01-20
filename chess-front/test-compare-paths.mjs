/**
 * DEEP ANALYSIS: Why does engine prefer d4 e4 over Nxe5 Nxf7?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, generateLegalMoves } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== Why d4 e4 over Nxe5 Nxf7? ===\n');

// Position: After Nf6 e5, White to move
const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

// PATH A: d4 e4
console.log('=== PATH A: d4 e4 ===');
const posA = new GameState();
posA.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4:');
console.log('Static eval:', evaluate(posA));

clearSearchTables();
const blackA = findBestTurn(posA, 1);
console.log('Black responds (depth 1):', turnToString(posA, blackA));

// Apply black's moves
const posA2 = new GameState();
posA2.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
for (const m of blackA.moves) {
    makeMove(posA2, m);
}
console.log('After Black responds:');
console.log('Eval:', evaluate(posA2));

// PATH B: Nxe5 Nxf7
console.log('\n=== PATH B: Nxe5 Nxf7 ===');
const posB = new GameState();
// Knight on e5 takes f7, now on f7 attacking king and rook
// Wait - Nxe5 first, then Nxf7 is DIFFERENT knight?
// No wait - Nxe5 means knight from f3 goes to e5
// Then Nxf7 means knight from e5 goes to f7

// Actually let me trace this step by step:
// Start: White knights on c3 and f3
// Move 1: Nxe5 (f3 knight to e5, capturing pawn)
// Move 2: Nxf7 (e5 knight to f7, capturing pawn and forking)

// After Nxe5 Nxf7: knight on f7, f3 is empty, e5 is empty
posB.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('After Nxe5 Nxf7:');
console.log('Static eval:', evaluate(posB));
console.log('White has knight on f7 forking king e8 and rook h8!');

clearSearchTables();
const blackB = findBestTurn(posB, 1);
console.log('Black responds (depth 1):', turnToString(posB, blackB));

// Apply black's moves
const posB2 = new GameState();
posB2.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
for (const m of blackB.moves) {
    makeMove(posB2, m);
}
console.log('After Black responds:');
console.log('Eval:', evaluate(posB2));

console.log('\n=== MATERIAL COUNT ===');
function countMaterial(state) {
    let wPawns = 0, wKnights = 0, wBishops = 0, wRooks = 0, wQueens = 0;
    let bPawns = 0, bKnights = 0, bBishops = 0, bRooks = 0, bQueens = 0;
    for (let sq = 21; sq < 99; sq++) {
        const p = state.board[sq];
        if (p === 1) wPawns++;
        if (p === 2) wKnights++;
        if (p === 3) wBishops++;
        if (p === 4) wRooks++;
        if (p === 5) wQueens++;
        if (p === -1) bPawns++;
        if (p === -2) bKnights++;
        if (p === -3) bBishops++;
        if (p === -4) bRooks++;
        if (p === -5) bQueens++;
    }
    return { wPawns, wKnights, wBishops, wRooks, wQueens, bPawns, bKnights, bBishops, bRooks, bQueens };
}

console.log('After d4 e4 -> Black responds:');
console.log(countMaterial(posA2));

console.log('\nAfter Nxe5 Nxf7 -> Black responds:');
console.log(countMaterial(posB2));

// The key comparison
console.log('\n=== COMPARISON ===');
const evalA = evaluate(posA2);
const evalB = evaluate(posB2);
console.log('Path A (d4 e4 -> Black): eval =', evalA);
console.log('Path B (Nxe5 Nxf7 -> Black): eval =', evalB);

if (evalB > evalA) {
    console.log('\nNxe5 Nxf7 IS BETTER! Engine has a bug.');
} else {
    console.log('\nd4 e4 evaluates better after Black responds.');
}

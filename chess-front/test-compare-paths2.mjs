/**
 * DEEP ANALYSIS: Why does engine prefer d4 e4 over Nxe5 Nxf7?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, generateLegalMoves } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== Why d4 e4 over Nxe5 Nxf7? ===\n');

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

// PATH A: d4 e4
console.log('=== PATH A: d4 e4 ===');
const posA = new GameState();
posA.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4:');
console.log('Static eval:', evaluate(posA));

clearSearchTables();
const blackA = findBestTurn(posA, 1);
console.log('Black responds (depth 1):', turnToString(posA, blackA));

// Apply black's moves - blackA is the turn array directly
const posA2 = new GameState();
posA2.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
if (blackA) {
    for (const m of blackA) {
        makeMove(posA2, m);
    }
}
console.log('After Black responds:');
console.log('Eval:', evaluate(posA2));
console.log('Material:', countMaterial(posA2));

// PATH B: Nxe5 Nxf7
console.log('\n=== PATH B: Nxe5 Nxf7 ===');
const posB = new GameState();
// After Nxe5 Nxf7: knight on f7 attacking king e8 and rook h8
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
if (blackB) {
    for (const m of blackB) {
        makeMove(posB2, m);
    }
}
console.log('After Black responds:');
console.log('Eval:', evaluate(posB2));
console.log('Material:', countMaterial(posB2));

// The key comparison
console.log('\n=== COMPARISON ===');
const evalA = evaluate(posA2);
const evalB = evaluate(posB2);
console.log('Path A (d4 e4 -> Black): eval =', evalA);
console.log('Path B (Nxe5 Nxf7 -> Black): eval =', evalB);

if (evalB > evalA) {
    console.log('\n>>> Nxe5 Nxf7 IS BETTER! Engine has a bug.');
    console.log('Engine should prefer Nxe5 Nxf7 over d4 e4!');
} else {
    console.log('\n>>> d4 e4 evaluates better after Black responds.');
    console.log('This might explain why engine prefers it.');
}

// But wait - let's also check the immediate evaluation
console.log('\n=== Immediate evaluations (before Black responds) ===');
const posA_imm = new GameState();
posA_imm.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4: eval =', evaluate(posA_imm));

const posB_imm = new GameState();
posB_imm.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('After Nxe5 Nxf7: eval =', evaluate(posB_imm));

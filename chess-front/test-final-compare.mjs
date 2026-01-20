/**
 * FINAL TEST: Why does engine NOT play Nxe5 Nxf7?
 * 
 * After Nc3 Nf3, Black plays Nf6 e5.
 * White to move.
 * 
 * Nxe5 Nxf7 captures 2 pawns and attacks the h8 rook.
 * But engine plays d4 e4 instead.
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, generateAllTurns, algebraicToSquare, getMoveFrom, getMoveTo, squareToAlgebraic } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== After Nf6 e5, comparing White options ===\n');

// Position after Nf6 e5
// FEN: rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2
const startPos = new GameState();
startPos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

console.log('Starting position (White to move):');
console.log('White has Nc3 + Nf3');
console.log('Black has Nf6 + pawn on e5');
console.log('');

// Generate all White turns and find Nxe5 Nxf7
const f3 = algebraicToSquare('f3');
const e5 = algebraicToSquare('e5');
const f7 = algebraicToSquare('f7');

console.log('f3 =', f3, 'e5 =', e5, 'f7 =', f7);

const allWhiteTurns = generateAllTurns(startPos, WHITE, 2);
console.log('Total White turns:', allWhiteTurns.length);

// Find the turn Nxe5 Nxf7
let nxe5Nxf7Turn = null;
for (const turn of allWhiteTurns) {
    const [m1, m2] = turn;
    if (m1 && m2) {
        const from1 = getMoveFrom(m1);
        const to1 = getMoveTo(m1);
        const from2 = getMoveFrom(m2);
        const to2 = getMoveTo(m2);
        
        // First move: f3 to e5
        // Second move: e5 to f7
        if (from1 === f3 && to1 === e5 && from2 === e5 && to2 === f7) {
            nxe5Nxf7Turn = turn;
            console.log('Found Nxe5 Nxf7 turn!');
            break;
        }
    }
}

if (!nxe5Nxf7Turn) {
    console.log('ERROR: Could not find Nxe5 Nxf7 turn!');
} else {
    console.log('Turn string:', turnToString(startPos, nxe5Nxf7Turn));
}

// Search for best turn at depth 2
console.log('\n=== Engine search at depth 2 ===');
clearSearchTables();
const bestTurn = findBestTurn(startPos, 2, WHITE);
console.log('Best turn:', turnToString(startPos, bestTurn));

// Now let's manually evaluate both paths at depth 2
console.log('\n=== Manual comparison ===');

// Path A: d4 e4
console.log('\n--- PATH A: d4 e4 ---');
const posA = new GameState();
posA.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4, static eval:', evaluate(posA));

clearSearchTables();
const blackA = findBestTurn(posA, 1, BLACK);
console.log('Black responds:', turnToString(posA, blackA));

// Apply black's response
const posA2 = posA.clone ? posA.clone() : new GameState();
if (!posA2.clone) posA2.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
if (blackA) {
    for (const m of blackA) makeMove(posA2, m);
}
console.log('After Black responds, eval:', evaluate(posA2));

// Path B: Nxe5 Nxf7
console.log('\n--- PATH B: Nxe5 Nxf7 ---');
const posB = new GameState();
posB.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('After Nxe5 Nxf7, static eval:', evaluate(posB));

clearSearchTables();
const blackB = findBestTurn(posB, 1, BLACK);
console.log('Black responds:', turnToString(posB, blackB));

const posB2 = new GameState();
posB2.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
if (blackB) {
    for (const m of blackB) makeMove(posB2, m);
}
console.log('After Black responds, eval:', evaluate(posB2));

// Material check
console.log('\n=== Material after Black responds ===');

function countMaterial(state) {
    let white = 0, black = 0;
    const vals = [0, 1, 3, 3, 5, 9];
    for (let r = 0; r < 8; r++) {
        for (let f = 0; f < 8; f++) {
            const sq = 21 + f + r * 10;
            const p = state.board[sq];
            if (p > 0 && p < 7) white += vals[p];
            if (p < 0 && p > -7) black += vals[-p];
        }
    }
    return { white, black, diff: white - black };
}

console.log('Path A (d4 e4 -> Black):', countMaterial(posA2));
console.log('Path B (Nxe5 Nxf7 -> Black):', countMaterial(posB2));

// CRITICAL: What depth does the engine use when comparing these paths?
console.log('\n=== Key insight ===');
console.log('At depth 2:');
console.log('- White evaluates each of their turns');
console.log('- For each turn, they look at Black\'s BEST response (depth 1)');
console.log('- They pick the turn that leads to the worst position for Black');
console.log('');
console.log('Eval after d4 e4 + Black:', evaluate(posA2));
console.log('Eval after Nxe5 Nxf7 + Black:', evaluate(posB2));
console.log('');
if (evaluate(posA2) > evaluate(posB2)) {
    console.log('Engine correctly prefers d4 e4!');
} else if (evaluate(posB2) > evaluate(posA2)) {
    console.log('BUG: Engine should prefer Nxe5 Nxf7 but doesn\'t!');
}

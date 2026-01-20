/**
 * Verify the position after Nxe5 Nxf7
 */

import { GameState, evaluate, makeMove, algebraicToSquare, getMoveFrom, getMoveTo, generateAllTurns, WHITE, squareToAlgebraic } from './src/workers/marseillais-engine-v2.js';

console.log('=== Verifying position after Nxe5 Nxf7 ===\n');

// Start: After Nf6 e5
const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

console.log('Start position (after Nf6 e5):');
printBoard(pos);

// Find the Nxe5 Nxf7 turn
const f3 = algebraicToSquare('f3');
const e5 = algebraicToSquare('e5');
const f7 = algebraicToSquare('f7');

const allTurns = generateAllTurns(pos, WHITE, 2);

let targetTurn = null;
for (const turn of allTurns) {
    if (turn.length === 2) {
        const m1 = turn[0], m2 = turn[1];
        const from1 = getMoveFrom(m1), to1 = getMoveTo(m1);
        const from2 = getMoveFrom(m2), to2 = getMoveTo(m2);
        
        if (from1 === f3 && to1 === e5 && to2 === f7) {
            targetTurn = turn;
            console.log('Found Nxe5 ... Nxf7');
            console.log('  Move 1: from', squareToAlgebraic(from1), 'to', squareToAlgebraic(to1));
            console.log('  Move 2: from', squareToAlgebraic(from2), 'to', squareToAlgebraic(to2));
        }
    }
}

if (targetTurn) {
    // Apply the moves
    for (const m of targetTurn) {
        makeMove(pos, m);
    }
    
    console.log('\nAfter Nxe5 Nxf7:');
    printBoard(pos);
    console.log('Eval:', evaluate(pos));
} else {
    console.log('Turn not found!');
}

function printBoard(state) {
    console.log('');
    for (let rank = 7; rank >= 0; rank--) {
        let row = (8 - rank) + ' ';
        for (let file = 0; file < 8; file++) {
            const sq = 21 + file + rank * 10;
            const piece = state.board[sq];
            const chars = '.PNBRQKpnbrqk';
            row += (piece >= 0 ? chars[piece] : chars[6 - piece]) + ' ';
        }
        console.log(row);
    }
    console.log('  a b c d e f g h');
    console.log('');
}

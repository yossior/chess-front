/**
 * Debug the correct mailbox coordinates
 */

import { GameState, squareToAlgebraic, algebraicToSquare } from './src/workers/marseillais-engine-v2.js';

console.log('=== Correct coordinate mapping ===\n');

// MAILBOX_64 maps:
// a8=21, b8=22, ..., h8=28
// a7=31, b7=32, ..., h7=38
// ...
// a1=91, b1=92, ..., h1=98

const squares = ['a1', 'h1', 'a8', 'h8', 'e4', 'f7', 'e8', 'c3', 'f3', 'e5'];

for (const sq of squares) {
    const mb = algebraicToSquare(sq);
    const back = squareToAlgebraic(mb);
    console.log(`${sq} -> mailbox ${mb} -> back to ${back}`);
}

console.log('\n=== Position after Nxe5 Nxf7 ===');
const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

// Find all pieces
console.log('White knights:');
for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
        const sq64 = rank * 8 + file;
        // Map from 64 to 120
        const row = Math.floor(sq64 / 8);
        const col = sq64 % 8;
        const sq120 = 21 + col + row * 10;
        
        if (pos.board[sq120] === 2) {
            console.log(`  Knight at ${squareToAlgebraic(sq120)} (${sq120})`);
        }
    }
}

console.log('Black king:');
for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
        const sq64 = rank * 8 + file;
        const row = Math.floor(sq64 / 8);
        const col = sq64 % 8;
        const sq120 = 21 + col + row * 10;
        
        if (pos.board[sq120] === -6) {
            console.log(`  King at ${squareToAlgebraic(sq120)} (${sq120})`);
        }
    }
}

// Print full board
console.log('\nBoard:');
for (let rank = 7; rank >= 0; rank--) {
    let row = (8 - rank) + ' ';  // FEN rank 8 is display row 1
    for (let file = 0; file < 8; file++) {
        const sq120 = 21 + file + rank * 10;
        const piece = pos.board[sq120];
        const chars = '.PNBRQKpnbrqk';
        row += (piece >= 0 ? chars[piece] : chars[6 - piece]) + ' ';
    }
    console.log(row);
}
console.log('  a b c d e f g h');

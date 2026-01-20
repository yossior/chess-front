/**
 * Check position after Kxf7
 */

import { GameState, evaluate, WHITE, BLACK, isInCheck, generateLegalMoves } from './src/workers/marseillais-engine-v2.js';

console.log('=== Position after Kxf7 ===\n');

// After Nxe5 Nxf7, if Black plays Kxf7:
// Original: rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2
// After Kxf7: King moves from e8 to f7 (captures knight)
// Board should be: rnbq1b1r/pppp1kpp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R

const pos = new GameState();
// Note: The king moved from e8 to f7, no castling for Black
pos.loadFen('rnbq1b1r/pppp1kpp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R w KQ - 0 3');

// Print board
console.log('Board after Kxf7:');
for (let rank = 7; rank >= 0; rank--) {
    let row = (8 - rank) + ' ';
    for (let file = 0; file < 8; file++) {
        const sq = 21 + file + rank * 10;
        const piece = pos.board[sq];
        const chars = '.PNBRQKpnbrqk';
        row += (piece >= 0 ? chars[piece] : chars[6 - piece]) + ' ';
    }
    console.log(row);
}
console.log('  a b c d e f g h\n');

console.log('Static eval:', evaluate(pos));
console.log('Is White in check?', isInCheck(pos, WHITE));
console.log('Is Black in check?', isInCheck(pos, BLACK));

// Generate legal moves
const moves = generateLegalMoves(pos);
console.log('White has', moves.length, 'legal moves');

// Material count
let wm = 0, bm = 0;
const vals = [0, 1, 3, 3, 5, 9];
for (let sq = 21; sq < 99; sq++) {
    const p = pos.board[sq];
    if (p > 0 && p < 7) wm += vals[p];
    if (p < 0 && p > -7) bm += vals[-p];
}
console.log('Material: White =', wm, ', Black =', bm, ', diff =', wm - bm);

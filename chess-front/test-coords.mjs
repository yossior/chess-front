/**
 * Debug the mailbox-120 coordinates
 */

import { GameState, squareToAlgebraic } from './src/workers/marseillais-engine-v2.js';

console.log('=== Mailbox-120 coordinate check ===\n');

// In mailbox-120:
// Row 0 (rank 1) starts at index 21
// Each row is 10 squares wide
// So square at file f (index 5), rank 7 (index 6) is:
// 21 + 5 + 6*10 = 21 + 5 + 60 = 86

// Let's verify by loading FEN and checking positions

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('FEN: rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R');
console.log('');

// Print the board
for (let rank = 7; rank >= 0; rank--) {
    let row = (rank + 1) + ' ';
    for (let file = 0; file < 8; file++) {
        const sq = 21 + file + rank * 10;
        const piece = pos.board[sq];
        const pieceChar = '.PNBRQKpnbrqk'[piece + 6] || '?';
        row += pieceChar + ' ';
    }
    console.log(row);
}
console.log('  a b c d e f g h');

// Now let's find where the knight is
console.log('\nSearching for White knight (piece=2):');
for (let sq = 21; sq < 99; sq++) {
    if (pos.board[sq] === 2) {
        // Convert to algebraic
        const file = (sq - 21) % 10;
        const rank = Math.floor((sq - 21) / 10);
        if (file < 8) {
            const alg = String.fromCharCode(97 + file) + (rank + 1);
            console.log('  Knight at sq', sq, '=', alg);
        }
    }
}

console.log('\nSearching for Black king (piece=-6):');
for (let sq = 21; sq < 99; sq++) {
    if (pos.board[sq] === -6) {
        const file = (sq - 21) % 10;
        const rank = Math.floor((sq - 21) / 10);
        if (file < 8) {
            const alg = String.fromCharCode(97 + file) + (rank + 1);
            console.log('  King at sq', sq, '=', alg);
        }
    }
}

// My calculations:
console.log('\n=== My calculations ===');
const f7_calc = 21 + 5 + 6*10;
const e8_calc = 21 + 4 + 7*10;
console.log('f7 should be:', f7_calc, '(file f=5, rank 7=index 6)');
console.log('e8 should be:', e8_calc, '(file e=4, rank 8=index 7)');

// Using squareToAlgebraic
console.log('\nUsing squareToAlgebraic:');
console.log('Square 86:', squareToAlgebraic(86));
console.log('Square 95:', squareToAlgebraic(95));
console.log('Square', f7_calc, ':', squareToAlgebraic(f7_calc));
console.log('Square', e8_calc, ':', squareToAlgebraic(e8_calc));

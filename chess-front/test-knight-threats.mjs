/**
 * What does the knight on f7 threaten?
 * 
 * Knight on f7 attacks: d6, d8, e5, g5, h6, h8
 * - d8 = Black queen!
 * - h8 = Black rook!
 */

import { GameState, isSquareAttacked, algebraicToSquare, WHITE, BLACK } from './src/workers/marseillais-engine-v2.js';

console.log('=== Knight on f7 threats ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

// Knight on f7 attacks these squares
const knightAttacks = ['d6', 'd8', 'e5', 'g5', 'h6', 'h8'];

console.log('Knight on f7 attacks:');
for (const sq of knightAttacks) {
    const sqIdx = algebraicToSquare(sq);
    const piece = pos.board[sqIdx];
    const pieceNames = { 0: 'empty', 1: 'P', 2: 'N', 3: 'B', 4: 'R', 5: 'Q', 6: 'K', '-1': 'p', '-2': 'n', '-3': 'b', '-4': 'r', '-5': 'q', '-6': 'k' };
    console.log(`  ${sq}: ${pieceNames[piece] || piece}`);
}

// So the knight threatens:
// - d8: Black queen (Q value = 900)
// - h8: Black rook (R value = 500)
// - d6: empty
// - h6: empty (pawn on h7)
// - e5: empty (was pawn, now captured)
// - g5: empty

console.log('\n=== Threat values ===');
console.log('Knight threatens:');
console.log('  d8 (queen): 900 centipawns');
console.log('  h8 (rook): 500 centipawns');
console.log('  Total threat value: 1400 centipawns');
console.log('');
console.log('Knight is worth: 320 centipawns');
console.log('Even if Black captures the knight, White threatens to take 1400 worth of material!');
console.log('');
console.log('The hanging penalty of 640 is incorrect here.');
console.log('The correct evaluation should consider that:');
console.log('1. The knight already captured 2 pawns (160 centipawns)');
console.log('2. The knight threatens much more (1400 centipawns)');
console.log('3. Even after Kxf7, Black loses castling and has weak king');

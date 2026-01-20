/**
 * Debug the hanging piece threat detection
 */

import { GameState, getHangingPiecePenalty, WHITE, BLACK, algebraicToSquare } from './src/workers/marseillais-engine-v2.js';

console.log('=== Debug hanging piece threat detection ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

// The knight is on f7
// White knight (piece=2), White's perspective (color=1)
// Opponent is Black (color=-1)

// Knight attacks d8 which has Black queen (piece=-5)
// Check: is (-5) * (-1) > 0? Yes: (-5)*(-1) = 5 > 0 ✓

// Let me verify the squares
const f7 = algebraicToSquare('f7');
const d8 = algebraicToSquare('d8');
const h8 = algebraicToSquare('h8');

console.log('f7 =', f7, '-> piece =', pos.board[f7]);
console.log('d8 =', d8, '-> piece =', pos.board[d8]);
console.log('h8 =', h8, '-> piece =', pos.board[h8]);

// Knight offsets: -21, -19, -12, -8, 8, 12, 19, 21
const KNIGHT_OFFSETS = [-21, -19, -12, -8, 8, 12, 19, 21];

console.log('\nKnight on f7 attacks:');
for (const offset of KNIGHT_OFFSETS) {
    const targetSq = f7 + offset;
    const targetPiece = pos.board[targetSq];
    console.log(`  f7 + ${offset} = ${targetSq} -> piece = ${targetPiece}`);
}

// The issue: the knight threat check uses opponent's color, but we want to check
// if the hanging piece (White's knight) threatens OPPONENT's pieces
// opponent = -color = -WHITE = -1 = BLACK
// So we check if targetPiece * opponent > 0
// Black queen = -5, opponent = -1, (-5)*(-1) = 5 > 0 ✓ correct!

console.log('\nHanging penalty for White:', getHangingPiecePenalty(pos, WHITE));

/**
 * Check if Nc3 is considered hanging via pawn advance
 */

import { GameState, getHangingPiecePenalty, WHITE, BLACK, setEngineDebug, isSquareAttacked, squareToAlgebraic, algebraicToSquare } from './src/workers/marseillais-engine-v2.js';

console.log('=== Check Nc3 vulnerability ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

const c3 = algebraicToSquare('c3');
console.log('Nc3 at square', c3);
console.log('Is c3 attacked by Black?', isSquareAttacked(pos, c3, BLACK));

// Check for pawn advance threat
// Black pawns move DOWN (positive direction in mailbox)
// Capture directions for Black: -9 and -11 (going down the board)
// If Black has pawn on b5 or d5, and they advance to b4 or d4, they can capture c3

// Actually, let's check what pawns Black has
console.log('\nBlack pawns:');
const MAILBOX_64 = [
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 75, 76, 77, 78,
  81, 82, 83, 84, 85, 86, 87, 88,
  91, 92, 93, 94, 95, 96, 97, 98,
];

for (let sq64 = 0; sq64 < 64; sq64++) {
    const sq = MAILBOX_64[sq64];
    if (pos.board[sq] === -1) { // Black pawn
        console.log('  Pawn at', squareToAlgebraic(sq), '(', sq, ')');
    }
}

// c3 = 73
// Pawn advance for Black = -10 (going down)
// Capture directions for Black = -9, -11
// So pawn on b4 could advance to b3 and capture c3? No wait...
// Actually pawn advance + capture means: pawn moves forward, then diagonally captures

// For Black pawn to capture c3:
// If pawn is on b5 (62), it moves to b4 (72), then captures on c3 (73)
// b5 -> b4 (advance by -10), then b4xc3 (capture by +1? No...)

// Let me think about this more carefully:
// c3 = 73
// For Black to capture c3 with pawn advance + capture:
// Pawn on d4 (64) could be there if we had it, then d4xc3
// But there's no pawn on d4

// Actually the check is:
// attackFromSq = c3 + captureDir = 73 + (-9) = 64 (d4) or 73 + (-11) = 62 (b4)
// pawnCurrentSq = attackFromSq - pawnAdvanceDir = 64 - (-10) = 74 (d3) or 62 - (-10) = 72 (b3)

// Are there Black pawns on d3 (74) or b3 (72)?
console.log('\nChecking pawn advance positions:');
console.log('d3 (74) =', pos.board[74]);
console.log('b3 (72) =', pos.board[72]);

// Both are 0 (empty), so no pawn can advance to attack c3

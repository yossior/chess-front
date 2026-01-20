/**
 * Find ALL hanging White pieces
 */

import { GameState, getHangingPiecePenalty, WHITE, BLACK, setEngineDebug, isSquareAttacked, squareToAlgebraic } from './src/workers/marseillais-engine-v2.js';

console.log('=== Find all hanging White pieces ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

// Check each White piece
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

console.log('White pieces:');
for (let sq64 = 0; sq64 < 64; sq64++) {
    const sq = MAILBOX_64[sq64];
    const piece = pos.board[sq];
    
    if (piece > 0) { // White piece
        const pieceNames = ['.', 'P', 'N', 'B', 'R', 'Q', 'K'];
        const isAttacked = isSquareAttacked(pos, sq, BLACK);
        const isDefended = isSquareAttacked(pos, sq, WHITE);
        
        if (isAttacked) {
            console.log(`  ${pieceNames[piece]} at ${squareToAlgebraic(sq)} (${sq}): attacked=${isAttacked}, defended=${isDefended}`);
        }
    }
}

console.log('\nTotal hanging penalty:', getHangingPiecePenalty(pos, WHITE));

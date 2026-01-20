/**
 * Debug the hanging piece threat detection with logging
 */

import { GameState, getHangingPiecePenalty, WHITE, BLACK, setEngineDebug } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(true);

console.log('=== Debug hanging piece threat detection ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('Computing hanging penalty for White...');
const penalty = getHangingPiecePenalty(pos, WHITE);
console.log('\nFinal hanging penalty for White:', penalty);

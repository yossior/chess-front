/**
 * Compare engine choice at different depths
 */

import { GameState, findBestTurn, turnToString, WHITE, clearSearchTables, setEngineDebug } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== Engine choice at different depths ===\n');

// Position after Nf6 e5
const startPos = new GameState();
startPos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

console.log('Position: After Black plays Nf6 e5, White to move\n');

for (let depth = 1; depth <= 4; depth++) {
    clearSearchTables();
    console.log(`Depth ${depth}:`, turnToString(startPos, findBestTurn(startPos, depth, WHITE)));
}

/**
 * Add debug logging to trace the search
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, generateAllTurns, getMoveFrom, getMoveTo, algebraicToSquare, squareToAlgebraic, evalWithHanging, evalForColor, makeMove, undoMove } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(true); // Enable debug logging

console.log('=== Debug search for Nxe5 Nxf7 vs d4 e4 ===\n');

// Position after Nf6 e5
const startPos = new GameState();
startPos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

clearSearchTables();
console.log('Starting depth 2 search...\n');

const best = findBestTurn(startPos, 2, WHITE);
console.log('\nBest turn:', turnToString(startPos, best));

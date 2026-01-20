/**
 * Test: After Nxe5, can White fork with Nxf7?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, getMoveFrom, getMoveTo, squareToAlgebraic } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);
clearSearchTables();

console.log('=== Nxe5 Nxf7 fork analysis ===\n');

// Position: White knight on e5, can it play Nxf7?
// After Nf6 e5, if White plays Nxe5 (knight from f3 to e5):
// rnbqkb1r/pppp1ppp/5n2/4N3/8/2N5/PPPPPPPP/R1BQKB1R w KQkq - 0 2

// White knight on e5 CAN attack f7!
// If knight takes f7, it forks king on e8 and rook on h8!

const posAfterNxe5 = new GameState();
posAfterNxe5.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/8/2N5/PPPPPPPP/R1BQKB1R w KQkq - 0 2');

console.log('Position after Nxe5 (White to complete their turn):');
console.log('White knight on e5 can play Nxf7!');
console.log('');

// Check what the engine says
clearSearchTables();
const whiteBest = findBestTurn(posAfterNxe5, 2);
console.log('Engine says best continuation:', turnToString(posAfterNxe5, whiteBest));

// What if White plays Nxf7?
const posAfterNxf7 = new GameState();
posAfterNxf7.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
console.log('\nAfter Nxe5 Nxf7:');
console.log('Static eval:', evaluate(posAfterNxf7));
console.log('White has won a pawn and now attacks the rook!');

// Black must move king (loses castling) and cannot save the material
clearSearchTables();
const blackResp = findBestTurn(posAfterNxf7, 2);
console.log('Black responds:', turnToString(posAfterNxf7, blackResp));

console.log('\n=== WAIT - This is the FULL analysis ===');
console.log('Starting position: After Nc3 Nf3, Black plays Nf6 e5');
console.log('');

// The REAL question is: When evaluating Black's move Nf6 e5,
// does the engine look ahead and see that White can play Nxe5 Nxf7?

const startPos = new GameState();
startPos.loadFen('rnbqkbnr/pppppppp/8/8/8/2N2N2/PPPPPPPP/R1BQKB1R b KQkq - 1 1');
console.log('Position after Nc3 Nf3 (Black to move):');

clearSearchTables();
const blackBestD2 = findBestTurn(startPos, 2);
console.log('Black best at depth 2:', turnToString(startPos, blackBestD2));
console.log('');

// At depth 2:
// - Black considers Nf6 e5
// - Engine looks at White's response at depth 1
// - Does White see Nxe5 Nxf7?

console.log('At depth 2, after Black plays Nf6 e5, White sees:');
const afterNf6e5 = new GameState();
afterNf6e5.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

clearSearchTables();
const whiteD1 = findBestTurn(afterNf6e5, 1);
console.log('White at depth 1 after Nf6 e5:', turnToString(afterNf6e5, whiteD1));

clearSearchTables();
const whiteD2 = findBestTurn(afterNf6e5, 2);
console.log('White at depth 2 after Nf6 e5:', turnToString(afterNf6e5, whiteD2));

console.log('\n=== KEY INSIGHT ===');
console.log('The Nxe5 Nxf7 fork IS available!');
console.log('Engine sees: Nxf7 Nxd8 (captures queen!) as best after Nxe5.');
console.log('But engine at depth 2 prefers d4 e4 over Nxe5 Nxf7...');
console.log('');
console.log('This means either:');
console.log('1. Engine evaluation is wrong');
console.log('2. Black has a response to Nxe5 Nxf7 that the engine likes');
console.log('3. The fork is not as good as it seems');

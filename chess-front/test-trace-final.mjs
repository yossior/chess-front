/**
 * Final debug: Trace exact scores in the search tree
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, generateAllTurns, makeMove, evalWithHanging, evalForColor } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);

console.log('=== Exact search tree trace ===\n');

// Position after Nf6 e5, White to move
const startPos = new GameState();
startPos.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');

// === OPTION A: d4 e4 ===
console.log('=== OPTION A: d4 e4 ===');
const posAfterD4e4 = new GameState();
posAfterD4e4.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');

console.log('After d4 e4 (Black to move):');
console.log('  evalForColor(BLACK):', evalForColor(posAfterD4e4, BLACK));
console.log('  evalWithHanging(BLACK):', evalWithHanging(posAfterD4e4, BLACK));

// What's Black's best at depth 1?
clearSearchTables();
const blackBestA = findBestTurn(posAfterD4e4, 1, BLACK);
console.log('  Black\'s best (depth 1):', turnToString(posAfterD4e4, blackBestA));

// Apply it
const posAfterBlackA = new GameState();
posAfterBlackA.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
for (const m of blackBestA) makeMove(posAfterBlackA, m);
console.log('  After Black responds:');
console.log('    evalForColor(WHITE):', evalForColor(posAfterBlackA, WHITE));
console.log('    evalWithHanging(WHITE):', evalWithHanging(posAfterBlackA, WHITE));

// At depth 2, White gets: -searchTurns(depth=1) for Black
// searchTurns returns Black's best score from Black's perspective
// So White's score = -Black's best = -evalWithHanging(WHITE) = -(-475) = 475? No wait...

// Actually searchTurns at leaf (depth 0) returns evalWithHanging(state, color)
// At depth 1, Black searches and at depth 0 gets evalWithHanging for WHITE (their opponent)
// Wait no - at leaf, it's evalWithHanging(state, color) where color is the SEARCHING color

// Let me trace more carefully...

console.log('\n=== OPTION B: Nxe5 Nxf7 ===');
const posAfterNxe5Nxf7 = new GameState();
posAfterNxe5Nxf7.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('After Nxe5 Nxf7 (Black to move):');
console.log('  evalForColor(BLACK):', evalForColor(posAfterNxe5Nxf7, BLACK));
console.log('  evalWithHanging(BLACK):', evalWithHanging(posAfterNxe5Nxf7, BLACK));

clearSearchTables();
const blackBestB = findBestTurn(posAfterNxe5Nxf7, 1, BLACK);
console.log('  Black\'s best (depth 1):', turnToString(posAfterNxe5Nxf7, blackBestB));

const posAfterBlackB = new GameState();
posAfterBlackB.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
for (const m of blackBestB) makeMove(posAfterBlackB, m);
console.log('  After Black responds:');
console.log('    evalForColor(WHITE):', evalForColor(posAfterBlackB, WHITE));
console.log('    evalWithHanging(WHITE):', evalWithHanging(posAfterBlackB, WHITE));

// Now the key question: What scores do White actually see for each option?
console.log('\n=== KEY QUESTION ===');
console.log('In searchTurns at depth 1 (Black\'s turn):');
console.log('  - Generates all Black turns');
console.log('  - For each turn, calls searchTurns(depth=0) which returns evalWithHanging(state, WHITE)');
console.log('  - Returns the BEST score from Black\'s perspective = LOWEST evalWithHanging(WHITE)');
console.log('');
console.log('After d4 e4:');
console.log('  Black plays exd4 b5, then evalWithHanging(WHITE) =', evalWithHanging(posAfterBlackA, WHITE));
console.log('  searchTurns returns -(-475) to White = 475? No...');
console.log('');
console.log('Wait, let me re-read the searchTurns code...');

// Actually I need to check what evalWithHanging returns from each color's perspective
console.log('\n=== evalWithHanging sign convention ===');
console.log('Position after d4 e4 (before Black moves):');
console.log('  evalWithHanging(BLACK) =', evalWithHanging(posAfterD4e4, BLACK));
console.log('  evalWithHanging(WHITE) =', evalWithHanging(posAfterD4e4, WHITE));
console.log('  Note: These should be negatives of each other');

console.log('\nPosition after Nxe5 Nxf7 (before Black moves):');
console.log('  evalWithHanging(BLACK) =', evalWithHanging(posAfterNxe5Nxf7, BLACK));
console.log('  evalWithHanging(WHITE) =', evalWithHanging(posAfterNxe5Nxf7, WHITE));

// Ahh! After Nxe5 Nxf7, evalWithHanging(WHITE) is very low because the knight is hanging!
// So when Black is searching at depth 1, they see this low score and think "this is bad for White"
// They don't need to do anything - White's position is already bad due to hanging knight!

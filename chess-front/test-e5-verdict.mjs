/**
 * Test: Is Nf6 e5 a blunder for Black?
 * The user claims e5 loses to Nxe5 Nf3
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug } from './src/workers/marseillais-engine-v2.js';

setEngineDebug(false);
clearSearchTables();

console.log('=== Does Nf6 e5 lose material? ===\n');

// Position after Nc3 Nf3 (White to move)
const posAfterNc3Nf3 = new GameState();
posAfterNc3Nf3.loadFen('rnbqkbnr/pppppppp/8/8/8/2N2N2/PPPPPPPP/R1BQKB1R b KQkq - 1 1');
console.log('Position after Nc3 Nf3 (Black to move):');
console.log('Black\'s best move at depth 2:', turnToString(posAfterNc3Nf3, findBestTurn(posAfterNc3Nf3, 2)));
console.log('');

// Position after Black plays Nf6 e5
const posAfterNf6e5 = new GameState();
posAfterNf6e5.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2');
console.log('Position after Nf6 e5 (White to move):');

// What does the engine say is best for White?
clearSearchTables();
const whiteBestD2 = findBestTurn(posAfterNf6e5, 2);
console.log('White\'s best at depth 2:', turnToString(posAfterNf6e5, whiteBestD2));
console.log('Eval:', whiteBestD2.score);

// What about depth 3?
clearSearchTables();
const whiteBestD3 = findBestTurn(posAfterNf6e5, 3);
console.log('White\'s best at depth 3:', turnToString(posAfterNf6e5, whiteBestD3));
console.log('Eval:', whiteBestD3.score);

// What if White plays Nxe5 specifically?
console.log('\n=== Testing if White plays Nxe5 ===');

// Position after Nxe5 (knight captured e5 pawn)
const posAfterNxe5 = new GameState();
posAfterNxe5.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/8/2N5/PPPPPPPP/R1BQKB1R w KQkq - 0 2');
console.log('After Nxe5 (White\'s first move):');
console.log('Static eval:', evaluate(posAfterNxe5));

// White needs to complete their turn with a second move
// What's the best second move?
clearSearchTables();
const whiteContinue = findBestTurn(posAfterNxe5, 2);
console.log('White\'s best continuation after Nxe5:', turnToString(posAfterNxe5, whiteContinue));

// After Nxe5 d4 - testing common follow-up
const posAfterNxe5d4 = new GameState();
posAfterNxe5d4.loadFen('rnbqkb1r/pppp1ppp/5n2/4N3/3P4/2N5/PPP1PPPP/R1BQKB1R b KQkq d3 0 2');
console.log('\nAfter Nxe5 d4 (complete double-move):');
console.log('Static eval:', evaluate(posAfterNxe5d4));

// Black's best response
clearSearchTables();
const blackRespNxe5d4 = findBestTurn(posAfterNxe5d4, 2);
console.log('Black\'s best response:', turnToString(posAfterNxe5d4, blackRespNxe5d4));
console.log('Eval after Black responds:', blackRespNxe5d4.score);

// After d4 e4 (engine's preferred move) 
console.log('\n=== Testing if White plays d4 e4 (engine preferred) ===');
const posAfterD4e4 = new GameState();
posAfterD4e4.loadFen('rnbqkb1r/pppp1ppp/5n2/4p3/3PP3/2N2N2/PPP2PPP/R1BQKB1R b KQkq d3 0 2');
console.log('After d4 e4:');
console.log('Static eval:', evaluate(posAfterD4e4));

clearSearchTables();
const blackRespD4e4 = findBestTurn(posAfterD4e4, 2);
console.log('Black\'s best response:', turnToString(posAfterD4e4, blackRespD4e4));
console.log('Eval after Black responds:', blackRespD4e4.score);

console.log('\n=== CONCLUSION ===');
const nxe5Eval = blackRespNxe5d4.score;
const d4e4Eval = blackRespD4e4.score;
console.log('Nxe5 d4 -> Black responds, final eval:', nxe5Eval);
console.log('d4 e4 -> Black responds, final eval:', d4e4Eval);
console.log('');
if (d4e4Eval > nxe5Eval) {
    console.log('Engine correctly prefers d4 e4 because it leads to better eval after Black responds.');
    console.log('The e5 pawn is NOT freely hanging - capturing it allows Black counterplay.');
} else if (nxe5Eval > d4e4Eval) {
    console.log('Nxe5 is better! Engine should prefer capturing the pawn.');
    console.log('This is a bug - engine should see Nxe5 as best.');
} else {
    console.log('Both moves are approximately equal.');
}

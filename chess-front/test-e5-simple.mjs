import { GameState, findBestTurn, makeMove, turnToString, evaluate, WHITE, BLACK } from './src/workers/marseillais-engine-v2.js';

console.log('=== After Black plays Nf6 e5, what should White do? ===\n');

// Position: White: Nc3+Nf3, Black: Nf6+e5 pawn
const fen = 'rnbqkb1r/pppp1ppp/5n2/4p3/8/2N2N2/PPPPPPPP/R1BQKB1R w KQkq e6 0 2';

const game = new GameState();
game.loadFen(fen);
console.log('Position: White has Nc3+Nf3, Black has Nf6+e5');
console.log('White to move (double move)\n');

// What does the engine think is best?
console.log('Engine search at depth 2:');
const best = findBestTurn(game, 2);
console.log('Best turn:', turnToString(best.moves));
console.log('Evaluation:', best.score);
console.log('');

// Now test: if White plays Nxe5, what's the resulting position?
console.log('=== If White plays Nxe5 first... ===');
const f3 = 21 + 5 + 4*10; // f3
const e5 = 21 + 4 + 4*10; // e5

const afterNxe5 = new GameState();
afterNxe5.loadFen(fen);
makeMove(afterNxe5, f3, e5); // Nxe5
console.log('After Nxe5 (first half-move):');
console.log('  Static eval:', evaluate(afterNxe5));
console.log('  sideToMove:', afterNxe5.sideToMove === WHITE ? 'WHITE' : 'BLACK');
console.log('  moveNumber:', afterNxe5.moveNumber);

// Search for best continuation from this point
// Note: after Nxe5, White still needs to make their second move
console.log('');
console.log('Finding White\'s best second move after Nxe5...');
const afterFirst = findBestTurn(afterNxe5, 2);
console.log('Best continuation:', turnToString(afterFirst.moves));
console.log('Eval:', afterFirst.score);

// What if we test Nxe5 d4 specifically?
console.log('\n=== Testing Nxe5 d4 directly ===');
const d2 = 21 + 3 + 1*10; // d2
const d4 = 21 + 3 + 3*10; // d4

const afterNxe5d4 = new GameState();
afterNxe5d4.loadFen(fen);
makeMove(afterNxe5d4, f3, e5); // Nxe5
makeMove(afterNxe5d4, d2, d4); // d4
console.log('After Nxe5 d4:');
console.log('  sideToMove:', afterNxe5d4.sideToMove === WHITE ? 'WHITE' : 'BLACK');
console.log('  Static eval:', evaluate(afterNxe5d4));

// Now Black to move
console.log('\nBlack\'s best response to Nxe5 d4:');
const blackResp = findBestTurn(afterNxe5d4, 2);
console.log('Black plays:', turnToString(blackResp.moves));
console.log('Eval after Black moves:', blackResp.score);

// What if White plays d4 e4 (pawns)?
console.log('\n=== Testing d4 e4 (the engine\'s choice) ===');
const e2 = 21 + 4 + 1*10; // e2
const e4 = 21 + 4 + 3*10; // e4

const afterD4e4 = new GameState();
afterD4e4.loadFen(fen);
makeMove(afterD4e4, d2, d4); // d4
makeMove(afterD4e4, e2, e4); // e4
console.log('After d4 e4:');
console.log('  Static eval:', evaluate(afterD4e4));

console.log('\nBlack\'s best response to d4 e4:');
const blackResp2 = findBestTurn(afterD4e4, 2);
console.log('Black plays:', turnToString(blackResp2.moves));
console.log('Eval after Black moves:', blackResp2.score);

console.log('\n=== SUMMARY ===');
console.log('Nxe5 d4 -> Black responds, eval:', blackResp.score);
console.log('d4 e4 -> Black responds, eval:', blackResp2.score);
console.log('Engine prefers:', best.score >= blackResp.score ? 'd4 e4' : 'Nxe5');

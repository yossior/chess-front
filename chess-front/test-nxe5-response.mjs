import { GameState, findBestTurn, makeMove, turnToString, evaluate, WHITE, BLACK } from './src/workers/marseillais-engine-v2.js';

// Simple algebraic conversion
function sqToAlg(sq) {
    const file = (sq - 21) % 10;
    const rank = Math.floor((sq - 21) / 10);
    return String.fromCharCode(97 + file) + (rank + 1);
}

console.log('=== Re-checking the position after Nf6 e5 ===\n');

// Start from INITIAL position and play the moves
const game = new GameState();
console.log('Initial:');
console.log('FEN:', game.toFen());

// White plays Nc3 Nf3
game.sideToMove = WHITE;
game.moveNumber = 0; // first move of turn

// Find c3 and f3, also b1 and g1
const b1 = 21 + 1 + 0*10; // b1
const c3 = 21 + 2 + 4*10; // c3
const g1 = 21 + 6 + 0*10; // g1
const f3 = 21 + 5 + 4*10; // f3

console.log('b1 =', b1, 'c3 =', c3, 'g1 =', g1, 'f3 =', f3);

makeMove(game, b1, c3); // Nc3
console.log('After Nc3:');
console.log('FEN:', game.toFen());

makeMove(game, g1, f3); // Nf3  
console.log('After Nc3 Nf3:');
console.log('FEN:', game.toFen());
console.log('Side to move:', game.sideToMove === WHITE ? 'WHITE' : 'BLACK');

// Black plays Nf6 e5
const g8 = 21 + 6 + 7*10; // g8
const f6 = 21 + 5 + 5*10; // f6
const e7 = 21 + 4 + 6*10; // e7
const e5 = 21 + 4 + 4*10; // e5

makeMove(game, g8, f6); // Nf6
console.log('\nAfter Nf6:');
console.log('FEN:', game.toFen());

makeMove(game, e7, e5); // e5
console.log('After Nf6 e5:');
console.log('FEN:', game.toFen());
console.log('Side to move:', game.sideToMove === WHITE ? 'WHITE' : 'BLACK');
console.log('');

// Now WHITE to move - what does engine say?
console.log('=== Engine search at depth 2 ===');
const result = findBestTurn(game, 2);
console.log('Best turn:', turnToString(result.moves));
console.log('Evaluation:', result.score);
console.log('');

// What if White plays Nxe5?
console.log('=== What if White plays Nxe5? ===');
const afterNxe5 = new GameState();
afterNxe5.loadFen(game.toFen());
makeMove(afterNxe5, f3, e5); // Nxe5
console.log('After Nxe5:');
console.log('FEN:', afterNxe5.toFen());
console.log('Eval:', evaluate(afterNxe5));

// What's Black's best response?
console.log('\nBlack\'s best response at depth 2:');
const blackResp = findBestTurn(afterNxe5, 2);
console.log('Black plays:', turnToString(blackResp.moves));
console.log('Eval after:', blackResp.score);

// What if White plays Nxe5 and some second move?
console.log('\n=== What if White plays Nxe5 + various second moves? ===');
const secondMoves = [
    [21+3, 21+3+2*10], // d2-d4
    [21+4, 21+4+2*10], // e2-e4  
    [21+4, 21+4+10],   // e2-e3
    [21+0, 21+0+10],   // a2-a3
];

for (const [from, to] of secondMoves) {
    const test = new GameState();
    test.loadFen(game.toFen());
    makeMove(test, f3, e5); // Nxe5
    try {
        makeMove(test, from, to);
        console.log(`Nxe5 ${sqToAlg(from)}-${sqToAlg(to)}:`);
        console.log('  FEN:', test.toFen());
        const resp = findBestTurn(test, 2);
        console.log('  Black responds:', turnToString(resp.moves));
        console.log('  Eval:', resp.score);
    } catch (e) {
        console.log(`Nxe5 ${sqToAlg(from)}-${sqToAlg(to)}: Error - ${e.message}`);
    }
}

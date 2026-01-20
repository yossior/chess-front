/**
 * Why does evalWithHanging give 15 after Nxe5 Nxf7?
 */

import { GameState, evaluate, WHITE, BLACK, evalWithHanging, getHangingPiecePenalty, isSquareAttacked, algebraicToSquare } from './src/workers/marseillais-engine-v2.js';

console.log('=== Analyzing hanging piece detection after Nxe5 Nxf7 ===\n');

const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('Position: Knight on f7, Black to move');
console.log('Static eval:', evaluate(pos));

// Check if f7 is attacked by Black
const f7 = algebraicToSquare('f7');
console.log('\nIs f7 attacked by Black?', isSquareAttacked(pos, f7, BLACK));
console.log('Is f7 attacked by White?', isSquareAttacked(pos, f7, WHITE));

// Get the hanging piece penalty
console.log('\nHanging piece penalty:', getHangingPiecePenalty(pos, WHITE));

// The issue: The knight on f7 is attacked by Black (king on e8 can take)
// and NOT defended by any White piece.
// So it's "hanging" and gives a penalty!

console.log('\nThis is the bug!');
console.log('The knight on f7 is indeed hanging - Black can play Kxf7.');
console.log('BUT in double-move chess, White played this as their DOUBLE move.');
console.log('So White already got the benefit (2 pawns captured).');
console.log('The penalty for the "hanging" knight is incorrect here!');

// Let's also check what happens when Black takes the knight
console.log('\n=== If Black plays Kxf7 ===');
const posAfterKxf7 = new GameState();
posAfterKxf7.loadFen('rnbqkb1r/pppp1kpp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R w KQkq - 0 2');
console.log('Static eval after Kxf7:', evaluate(posAfterKxf7));
console.log('White has lost the knight (-3), but captured 2 pawns (+2)');
console.log('Net: -1 pawn = -80 centipawns from material swap');
console.log('BUT Black also lost castling rights, so it might be roughly equal');

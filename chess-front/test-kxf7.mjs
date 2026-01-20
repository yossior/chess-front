/**
 * Why can't Black play Kxf7?
 */

import { GameState, findBestTurn, turnToString, evaluate, WHITE, BLACK, clearSearchTables, setEngineDebug, makeMove, generateLegalMoves, squareToAlgebraic, getMoveFrom, getMoveTo, isSquareAttacked } from './src/workers/marseillais-engine-v2.js';

console.log('=== Can Black play Kxf7? ===\n');

// Position: rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2
const pos = new GameState();
pos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

const f7 = 21 + 5 + 6*10;
const e8 = 21 + 4 + 7*10;

console.log('Knight on f7, King on e8');
console.log('f7 =', f7, 'e8 =', e8);

// Is f7 attacked by White (defended)?
console.log('Is f7 attacked by White?', isSquareAttacked(pos, f7, WHITE));

// What White pieces attack f7?
console.log('\nChecking what attacks f7:');
// f7 is at (5, 6) in file/rank

// In double-move chess, after Nxf7, is the knight protected?
// Let's check each White piece:
// - Nc3 at c3 (21 + 2 + 4*10 = 63) - knight moves
// - All pawns on rank 2

const c3 = 21 + 2 + 4*10;
console.log('Nc3 at square', c3);

// Knight on c3 can attack: b5,d5,a4,e4,a2,e2,b1,d1
// Does it attack f7? c3 to f7: delta = f7 - c3 = 88 - 63 = 25
// Knight jumps: ±21, ±19, ±12, ±8
// 25 is not a knight jump. So NO.

// So the knight on f7 is NOT defended! King CAN capture it!
// But why are there 0 Kxf7 turns?

console.log('\nGenerating all Black moves...');
const moves = generateLegalMoves(pos);
console.log('Total legal moves:', moves.length);

// Find moves that go to f7
const movesToF7 = moves.filter(m => getMoveTo(m) === f7);
console.log('Moves to f7:', movesToF7.length);

for (const m of movesToF7) {
    const from = getMoveFrom(m);
    console.log('  From', from, '(', squareToAlgebraic(from), ') to f7');
}

// Wait - what piece is on e8?
console.log('\nBoard at e8:', pos.board[e8]);
console.log('Board at f7:', pos.board[f7]);

// Piece codes: 6 = WHITE_KING, -6 = BLACK_KING
// 2 = WHITE_KNIGHT, -2 = BLACK_KNIGHT

// If e8 has the king (-6) and f7 has White knight (2), then Kxf7 should be legal
// Unless... after Kxf7, Black is in check?

console.log('\n=== Checking if Kxf7 puts Black in check ===');

// If king moves to f7, is f7 attacked by White?
// We already checked - f7 IS attacked by White (knight)
// Wait, that's BEFORE the capture. After capture, the knight is gone!

// Let me manually check what attacks f7 after the knight is removed:
const testPos = new GameState();
testPos.loadFen('rnbqkb1r/pppp1Npp/5n2/8/8/2N5/PPPPPPPP/R1BQKB1R b KQkq - 0 2');
// Remove knight from f7
testPos.board[f7] = 0;
console.log('After removing knight from f7:');
console.log('Is f7 attacked by White?', isSquareAttacked(testPos, f7, WHITE));

// Also need to check: would the king on f7 be in check from any White piece?
// Specifically from the other knight on c3
console.log('Is f7 attacked by knight on c3?');
// Knight on c3 jumps: a4, b5, d5, e4, a2, e2, b1, d1
// None of these is f7. So NO.

// What about pawns?
// White pawns on rank 2. None attack f7.

// What about bishops, rooks, queen?
// They're all on rank 1, none can see f7 through other pieces.

console.log('\nSo Kxf7 SHOULD be legal!');
console.log('Why did we find 0 turns with Kxf7?');

// Let me check the raw moves for king
console.log('\nKing moves:');
const kingMoves = moves.filter(m => {
    const from = getMoveFrom(m);
    return pos.board[from] === -6; // Black king
});
console.log('King has', kingMoves.length, 'legal moves');
for (const m of kingMoves) {
    const to = getMoveTo(m);
    console.log('  King to', squareToAlgebraic(to), '(', to, ')');
}

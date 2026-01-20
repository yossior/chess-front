import { 
  GameState, findBestTurn, makeMove, evalWithHanging, getHangingPiecePenalty, 
  isSquareAttacked, algebraicToSquare, generateAllTurns, WHITE, BLACK, 
  clearSearchTables, moveToSan
} from './src/workers/marseillais-engine-v2.js';

// Position after:
// 1. Nc3 Nf3 (White)
// 2. Nc6 d5 (Black)
// 3. e3 Bc4 (White) - some development
// Now Black plays Nf6 Ng4, hanging the knight to h3 hxg4

// Let's first check the position AFTER Nf6 Ng4 to see if the knight is detected as hanging
console.log('============================================================');
console.log('TEST: Ng4 blunder - knight should be detected as hanging');
console.log('============================================================');

// Position after Nc3 Nf3, Nc6 d5, e3 Bc4
// FEN: r1bqkbnr/ppp1pppp/2n5/3p4/2B5/2N1PN2/PPPP1PPP/R1BQK2R b KQkq - 2 3
const beforeBlunder = new GameState();
beforeBlunder.loadFen('r1bqkbnr/ppp1pppp/2n5/3p4/2B5/2N1PN2/PPPP1PPP/R1BQK2R b KQkq - 2 3');

console.log('Position before Black\'s move (Black to play):');
console.log('FEN: r1bqkbnr/ppp1pppp/2n5/3p4/2B5/2N1PN2/PPPP1PPP/R1BQK2R b KQkq - 2 3');

// Find what the engine wants to play
clearSearchTables();
const blackMove = findBestTurn(beforeBlunder, 2, BLACK, 2);
let blackSAN = '';
let clone = beforeBlunder.clone();
for (const m of blackMove) {
  blackSAN += moveToSan(clone, m) + ' ';
  makeMove(clone, m);
}
console.log('\nBlack\'s best move at depth 2:', blackSAN);

// Now let's manually play Nf6 Ng4 and see the hanging detection
console.log('\n--- Checking if Nf6 Ng4 is detected as bad ---');

// Find Nf6 Ng4 move
const allBlackTurns = generateAllTurns(beforeBlunder, BLACK, 2);
let nf6ng4 = null;
for (const turn of allBlackTurns) {
  let c = beforeBlunder.clone();
  const s1 = moveToSan(c, turn[0]);
  makeMove(c, turn[0]);
  const s2 = turn.length > 1 ? moveToSan(c, turn[1]) : '';
  if (s1 === 'Nf6' && s2 === 'Ng4') {
    nf6ng4 = turn;
    break;
  }
}

if (nf6ng4) {
  const afterNg4 = beforeBlunder.clone();
  for (const m of nf6ng4) makeMove(afterNg4, m);
  
  console.log('Position after Nf6 Ng4:');
  
  // Check g4 square
  const g4 = algebraicToSquare('g4');
  const h2 = algebraicToSquare('h2');
  const h3 = algebraicToSquare('h3');
  
  console.log('g4 square:', g4);
  console.log('Piece on g4:', afterNg4.board[g4], '(should be -2 = Black knight)');
  console.log('h2 square:', h2, 'Piece:', afterNg4.board[h2], '(should be 1 = White pawn)');
  console.log('h3 square:', h3, 'Piece:', afterNg4.board[h3], '(should be 0 = empty)');
  
  console.log('\nIs g4 attacked by White?', isSquareAttacked(afterNg4, g4, WHITE));
  console.log('Is g4 defended by Black?', isSquareAttacked(afterNg4, g4, BLACK));
  
  console.log('\nBlack hanging penalty:', getHangingPiecePenalty(afterNg4, BLACK));
  console.log('White hanging penalty:', getHangingPiecePenalty(afterNg4, WHITE));
  console.log('Eval (White perspective):', evalWithHanging(afterNg4, WHITE));
  
  // What does White play after Nf6 Ng4?
  clearSearchTables();
  const whiteResp = findBestTurn(afterNg4, 1, WHITE, 2);
  let whiteSAN = '';
  let c2 = afterNg4.clone();
  for (const m of whiteResp) {
    whiteSAN += moveToSan(c2, m) + ' ';
    makeMove(c2, m);
  }
  console.log('\nWhite\'s response at depth 1:', whiteSAN);
  console.log('Eval after White responds:', evalWithHanging(c2, WHITE));
} else {
  console.log('Could not find Nf6 Ng4 turn!');
}

// Test a different simpler position: Knight on g4, pawn on h2, h3 empty
console.log('\n============================================================');
console.log('TEST: Simple position - Black knight on g4, White pawn on h2');
console.log('============================================================');

// Custom position with just the essential pieces
const simple = new GameState();
// FEN with knight on g4 and pawn on h2
simple.loadFen('4k3/8/8/8/6n1/8/7P/4K3 w - - 0 1');

console.log('FEN: 4k3/8/8/8/6n1/8/7P/4K3 w - - 0 1');
console.log('Black knight on g4, White pawn on h2');

const g4 = algebraicToSquare('g4');
const h2 = algebraicToSquare('h2');
const h3 = algebraicToSquare('h3');

console.log('g4 square:', g4, 'Piece:', simple.board[g4]);
console.log('h2 square:', h2, 'Piece:', simple.board[h2]);
console.log('h3 square:', h3, 'Piece:', simple.board[h3]);

console.log('\nIs g4 attacked by White?', isSquareAttacked(simple, g4, WHITE));
console.log('Is g4 defended by Black?', isSquareAttacked(simple, g4, BLACK));

console.log('\nBlack hanging penalty:', getHangingPiecePenalty(simple, BLACK));
console.log('White hanging penalty:', getHangingPiecePenalty(simple, WHITE));
console.log('Eval (White perspective):', evalWithHanging(simple, WHITE));

// Debug the pawn detection more
console.log('\nDebug pawn detection:');
console.log('For BLACK knight on g4 (67), opponent = WHITE');
console.log('captureDir = 9 or 11 (White pawn captures up-left or up-right)');
console.log('attackFromSq = 67 + 9 =', 67 + 9, '(should be 76=f3)');
console.log('attackFromSq = 67 + 11 =', 67 + 11, '(should be 78=h3)');
console.log('pawnAdvanceDir = -10');
console.log('pawnCurrentSq for f3 = 76 + (-10) =', 76 - 10);
console.log('pawnCurrentSq for h3 = 78 + (-10) =', 78 - 10);
console.log('Piece at square 68:', simple.board[68]);
console.log('Piece at square 88 (h2):', simple.board[88]);
console.log('Piece at square 78 (h3):', simple.board[78]);

// White should play h3 hxg4
clearSearchTables();
const whiteMove = findBestTurn(simple, 1, WHITE, 2);
let wSAN = '';
let c3 = simple.clone();
for (const m of whiteMove) {
  wSAN += moveToSan(c3, m) + ' ';
  makeMove(c3, m);
}
console.log('\nWhite\'s best move at depth 1:', wSAN);

// Debug: Check the pawn advance + capture detection
console.log('\n--- Debug: Pawn advance + capture detection ---');
console.log('Knight on g4, square 67');
console.log('If opponent is WHITE:');
console.log('  pawnAdvanceDir = -10 (White pawns move UP)');
console.log('  pawnStartDir = 10');
console.log('  For sideDir = 1:');
console.log('    attackFromSq = 67 + (-10) + 1 =', 67 - 10 + 1, '(should be h3)');
console.log('    pawnCurrentSq = attackFromSq + 10 =', 67 - 10 + 1 + 10, '(should be h2)');
console.log('  h2 square:', h2);
console.log('  h3 square:', h3);

// The issue: attackFromSq should be h3 (78), not 58!
// g4 in mailbox-120 format:
// Row 4 (index 4 from bottom), column g (index 7)
// mailbox = 21 + col + row*10 = 21 + 6 + 4*10 = 67
// Actually: rank 4 = row 4 from top = row index 4
// Wait, ranks in chess: rank 1 is row 0 from WHITE's perspective (bottom)
// In our board, row 0 is rank 8, row 7 is rank 1
// So g4 = file 6 (g), rank 4 = row 4 (from top)
// mailbox = 21 + 6 + 4*10 = 21 + 6 + 40 = 67 ✓

// h3 = file 7 (h), rank 3 = row 5 (from top)
// mailbox = 21 + 7 + 5*10 = 21 + 7 + 50 = 78 ✓

// h2 = file 7 (h), rank 2 = row 6 (from top)
// mailbox = 21 + 7 + 6*10 = 21 + 7 + 60 = 88 ✓

// For knight on g4 (67), checking h3 hxg4:
// pawnAdvanceDir = -10 (White moves UP = lower numbers)
// But wait, in our board higher numbers are LOWER ranks (closer to rank 1)
// So White pawns moving UP would be going from 88 (h2) to 78 (h3)
// That's 88 - 10 = 78 ✓
// So pawnAdvanceDir should be -10

// attackFromSq = sq + pawnAdvanceDir + sideDir
// For knight at g4 (67), we want pawn at h3 (78)
// 67 + (-10) + 1 = 58 ❌ (not 78!)

// The issue is: the pawn doesn't attack FROM sq + pawnAdvanceDir + sideDir
// The pawn attacks DIAGONALLY. If pawn is on h3, it attacks g4.
// h3 = 78, g4 = 67
// 78 attacks 67? The pawn on h3 attacks f4 (77-1-10=66) and g4... wait
// White pawn on h3 captures on g4:
// h3 (78) + captureDir (diagonal) = g4 (67)
// captureDir for White = -10 ± 1 = -11 or -9
// 78 + (-11) = 67 ✓ (g4)

// So the issue is: when looking for pawn attacks on our piece:
// We're on sq (g4 = 67)
// We want to find a pawn that can move to attack us
// White pawn captures diagonally up-left or up-right
// If pawn is on h3 (78), it captures to g4 (67) via -11
// So we need: attackFromSq such that attackFromSq + captureDir = sq
// attackFromSq = sq - captureDir = 67 - (-11) = 78 ✓
// Or: attackFromSq = sq + 11 or sq + 9

// But the code does: attackFromSq = sq + pawnAdvanceDir + sideDir
// = 67 + (-10) + 1 = 58 (this is wrong!)

// The fix: for checking pawn capture from above (White), we need:
// attackFromSq = sq + 11 (for h3 attacking g4) or sq + 9 (for f3 attacking g4)

console.log('\nBug found! The pawn attack detection is checking wrong squares.');
console.log('Expected attackFromSq for h3 hxg4: 78');
console.log('Actual calculation: 67 + (-10) + 1 = 58');
console.log('The formula should be: sq + captureDir = sq + 11 or sq + 9 for White pawns');


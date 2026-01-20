import { 
  GameState, findBestTurn, makeMove, evalWithHanging, getHangingPiecePenalty, 
  isSquareAttacked, algebraicToSquare, generateAllTurns, WHITE, BLACK, 
  clearSearchTables, moveToSan
} from './src/workers/marseillais-engine-v2.js';

// Position after Nc3 Nf3 -> Nc6 d5 -> Nxd5 Nc3
// White captured pawn, knight is back on c3
// FEN: r1bqkbnr/ppp1pppp/2n5/8/8/2N2N2/PPPPPPPP/R1BQKB1R b KQkq - 0 2
const state = new GameState();
state.loadFen('r1bqkbnr/ppp1pppp/2n5/8/8/2N2N2/PPPPPPPP/R1BQKB1R b KQkq - 0 2');

console.log('Position after Nxd5 Nc3 (White up a pawn, Black to move):');
console.log('White has captured the d5 pawn and retreated knight to c3');

// Find Bh3 Bxg2
const allBlackTurns = generateAllTurns(state, BLACK, 2);
let bh3bxg2 = null;

for (const turn of allBlackTurns) {
  const clone = state.clone();
  const san1 = moveToSan(clone, turn[0]);
  makeMove(clone, turn[0]);
  const san2 = turn.length > 1 ? moveToSan(clone, turn[1]) : '';
  if (turn.length > 1) {
    makeMove(clone, turn[1]);
  }
  
  if (san1 === 'Bh3' && san2 === 'Bxg2') {
    bh3bxg2 = turn;
    console.log('\nFound Bh3 Bxg2!');
    
    // Check if Black's bishop on g2 is detected as hanging
    const g2 = algebraicToSquare('g2');
    console.log('g2 square:', g2);
    console.log('Piece on g2:', clone.board[g2], '(should be -3 = Black bishop)');
    console.log('Is g2 attacked by White?', isSquareAttacked(clone, g2, WHITE));
    console.log('Is g2 defended by Black?', isSquareAttacked(clone, g2, BLACK));
    console.log('Black hanging penalty:', getHangingPiecePenalty(clone, BLACK));
    console.log('White hanging penalty:', getHangingPiecePenalty(clone, WHITE));
    console.log('Eval for White:', evalWithHanging(clone, WHITE));
    
    // Check what White pieces are attacked
    console.log('\nWhite pieces under attack:');
    const MAILBOX_64 = [];
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        MAILBOX_64.push(21 + f + r * 10);
      }
    }
    for (let i = 0; i < 64; i++) {
      const sq = MAILBOX_64[i];
      const piece = clone.board[sq];
      if (piece > 0) { // White piece
        const isDefended = isSquareAttacked(clone, sq, WHITE);
        const isAttacked = isSquareAttacked(clone, sq, BLACK);
        if (isAttacked) {
          const sqName = String.fromCharCode(97 + (sq % 10 - 1)) + (8 - Math.floor((sq - 21) / 10));
          console.log(`  piece ${piece} on ${sqName}: attacked=${isAttacked}, defended=${isDefended}`);
        }
      }
    }
    
    // The bishop on g2 should be HANGING because:
    // - It's attacked by White's f1 bishop
    // - It's NOT defended by any Black piece
    if (!isSquareAttacked(clone, g2, BLACK) && isSquareAttacked(clone, g2, WHITE)) {
      console.log('\n✅ CORRECT: Bishop on g2 is detected as hanging!');
    } else {
      console.log('\n❌ BUG: Bishop on g2 should be detected as hanging!');
    }
    break;
  }
}

if (!bh3bxg2) {
  console.log('Could not find Bh3 Bxg2 move');
}

// Now check what White's recapture would be
console.log('\n--- After Bh3 Bxg2, what does White play? ---');
const posAfterBxg2 = state.clone();
for (const m of bh3bxg2) {
  makeMove(posAfterBxg2, m);
}

clearSearchTables();
const whiteBest = findBestTurn(posAfterBxg2, 1, WHITE, 2);
let whiteSAN = '';
const clone = posAfterBxg2.clone();
for (const m of whiteBest) {
  whiteSAN += moveToSan(clone, m) + ' ';
  makeMove(clone, m);
}
console.log('White best response:', whiteSAN);

// Check eval after White recaptures
console.log('Eval after White recaptures:', evalWithHanging(clone, WHITE));

// ==========================================
// NEW TEST: Check White's best move after Nc6 d5
// ==========================================
console.log('\n============================================================');
console.log('TEST: What does White play after Nc3 Nf3 -> Nc6 d5?');
console.log('============================================================');

// Position after 1. Nc3 Nf3 Nc6 d5
// FEN: rnbqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKBNR w KQkq d6 0 2
const opening2 = new GameState();
opening2.loadFen('rnbqkbnr/ppp1pppp/2n5/3p4/8/2N2N2/PPPPPPPP/R1BQKBNR w KQkq d6 0 2');

console.log('Position after 1. Nc3 Nf3 Nc6 d5 (White to move):');
console.log('White should play Nxd5 to win the pawn!');

// Check White's best at depth 1 and 2
clearSearchTables();
console.log('\nWhite best at depth 1:');
const whiteD1 = findBestTurn(opening2, 1, WHITE, 2);
let whiteD1SAN = '';
let clone2 = opening2.clone();
for (const m of whiteD1) {
  whiteD1SAN += moveToSan(clone2, m) + ' ';
  makeMove(clone2, m);
}
console.log('  Move:', whiteD1SAN);
console.log('  Eval after move (White perspective):', evalWithHanging(clone2, WHITE));

clearSearchTables();
console.log('\nWhite best at depth 2:');
const whiteD2 = findBestTurn(opening2, 2, WHITE, 2);
let whiteD2SAN = '';
clone2 = opening2.clone();
for (const m of whiteD2) {
  whiteD2SAN += moveToSan(clone2, m) + ' ';
  makeMove(clone2, m);
}
console.log('  Move:', whiteD2SAN);
console.log('  Eval after move (White perspective):', evalWithHanging(clone2, WHITE));

// Check if Nxd5 is in the top moves for White
console.log('\n--- Checking all White moves that start with Nxd5 ---');
const allWhiteTurns = generateAllTurns(opening2, WHITE, 2);
let foundNxd5 = [];
for (const turn of allWhiteTurns) {
  let clone3 = opening2.clone();
  const san1 = moveToSan(clone3, turn[0]);
  if (san1 === 'Nxd5' || san1 === 'Ncxd5' || san1 === 'Nfxd5') {
    makeMove(clone3, turn[0]);
    const san2 = turn.length > 1 ? moveToSan(clone3, turn[1]) : '';
    if (turn.length > 1) makeMove(clone3, turn[1]);
    const evalAfter = evalWithHanging(clone3, WHITE);
    console.log(`  ${san1} ${san2}: eval=${evalAfter}`);
    foundNxd5.push({ turn, san: `${san1} ${san2}`, eval: evalAfter });
  }
}

if (foundNxd5.length === 0) {
  console.log('  No Nxd5 moves found!');
}

// Sort by eval
foundNxd5.sort((a, b) => b.eval - a.eval);
console.log('\nBest Nxd5 continuation:', foundNxd5[0]?.san, 'eval:', foundNxd5[0]?.eval);

// Check what happens with Nxd5 e4 at depth 2
console.log('\n--- What does Black respond to Nxd5 e4? ---');
// Position after Nxd5 e4: rnbqkbnr/ppp1pppp/2n5/3N4/4P3/5N2/PPPP1PPP/R1BQKB1R b KQkq e3 0 2
const afterNxd5e4 = new GameState();
afterNxd5e4.loadFen('rnbqkbnr/ppp1pppp/2n5/3N4/4P3/5N2/PPPP1PPP/R1BQKB1R b KQkq e3 0 2');

clearSearchTables();
const blackBest = findBestTurn(afterNxd5e4, 1, BLACK, 2);
let blackBestSAN = '';
let clone4 = afterNxd5e4.clone();
for (const m of blackBest) {
  blackBestSAN += moveToSan(clone4, m) + ' ';
  makeMove(clone4, m);
}
console.log('Black best at depth 1:', blackBestSAN);
console.log('Eval after Black response (White perspective):', evalWithHanging(clone4, WHITE));

// Check Nd4 which refutes Nxd5?
console.log('\n--- Checking Nd4 e5 (potential refutation) ---');
const nd4pos = afterNxd5e4.clone();
// Find and apply Nd4
const allBlackMoves = generateAllTurns(afterNxd5e4, BLACK, 2);
let nd4e5turn = null;
for (const turn of allBlackMoves) {
  let c = afterNxd5e4.clone();
  const s1 = moveToSan(c, turn[0]);
  if (s1 === 'Nd4') {
    makeMove(c, turn[0]);
    const s2 = turn.length > 1 ? moveToSan(c, turn[1]) : '';
    if (s2 === 'e5') {
      nd4e5turn = turn;
      break;
    }
  }
}

if (nd4e5turn) {
  let c = afterNxd5e4.clone();
  for (const m of nd4e5turn) makeMove(c, m);
  console.log('After Nd4 e5:');
  console.log('  Eval (White):', evalWithHanging(c, WHITE));
  console.log('  White hanging:', getHangingPiecePenalty(c, WHITE));
  console.log('  Black hanging:', getHangingPiecePenalty(c, BLACK));
  
  // Check what pieces are attacked
  console.log('  White knight on d5 - attacked by Black?', isSquareAttacked(c, algebraicToSquare('d5'), BLACK));
  console.log('  White knight on f3 - attacked by Black?', isSquareAttacked(c, algebraicToSquare('f3'), BLACK));
}

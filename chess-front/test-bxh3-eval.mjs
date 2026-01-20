/**
 * Debug: Why does engine prefer f6 fxg5 over Bxh3 (free rook capture)?
 */

import {
  GameState,
  WHITE,
  BLACK,
  generateLegalMoves,
  makeMove,
  undoMove,
  algebraicToSquare,
  squareToAlgebraic,
  findBestTurn,
  turnToString,
  evaluate,
  setEngineDebug
} from './src/workers/marseillais-engine-v2.js';

setEngineDebug(true);

const MAILBOX_64 = new Int8Array([
  21, 22, 23, 24, 25, 26, 27, 28,
  31, 32, 33, 34, 35, 36, 37, 38,
  41, 42, 43, 44, 45, 46, 47, 48,
  51, 52, 53, 54, 55, 56, 57, 58,
  61, 62, 63, 64, 65, 66, 67, 68,
  71, 72, 73, 74, 75, 76, 77, 78,
  81, 82, 83, 84, 85, 86, 87, 88,
  91, 92, 93, 94, 95, 96, 97, 98,
]);

function printBoard(state) {
  console.log('  a b c d e f g h');
  for (let rank = 0; rank < 8; rank++) {
    let row = (8 - rank) + ' ';
    for (let file = 0; file < 8; file++) {
      const sq64 = rank * 8 + file;
      const sq = MAILBOX_64[sq64];
      const piece = state.board[sq];
      const pieceChar = {
        0: '.',
        1: 'P', 2: 'N', 3: 'B', 4: 'R', 5: 'Q', 6: 'K',
        [-1]: 'p', [-2]: 'n', [-3]: 'b', [-4]: 'r', [-5]: 'q', [-6]: 'k'
      }[piece] || '?';
      row += pieceChar + ' ';
    }
    console.log(row);
  }
}

// Set up the position directly using FEN-style approach
const state = new GameState();

// Set up the exact position from the game before black's move 2:
// After: h4 Rh3 | Nc6 d5 | Nf3 Ng5
// FEN should be: rnbqkbnr/pp2pppp/2p5/3p2N1/7P/7R/PPPPPPP1/RNBQKB2 b Qkq - 0 3
// Wait, the issue is c6 has a pawn, not knight - let me fix the setup

// Actually let me just construct this manually
state.loadFen('rnbqkbnr/pp2pppp/2n5/3p2N1/7P/7R/PPPPPPP1/RNBQKB2 b Qkq - 0 3');

console.log('Position: Black to move');
printBoard(state);

console.log('\n=== Testing Bxh3 as first move ===');

// Find the Bxh3 move
const legalMoves = generateLegalMoves(state, BLACK);
let bxh3Move = null;
for (const move of legalMoves) {
  const from = move & 0x7F;
  const to = (move >> 7) & 0x7F;
  const captured = ((move >> 14) & 0xF) - 6;
  
  if (squareToAlgebraic(from) === 'c8' && squareToAlgebraic(to) === 'h3') {
    bxh3Move = move;
    console.log(`Found Bxh3: from=${squareToAlgebraic(from)} to=${squareToAlgebraic(to)} captured=${captured}`);
    break;
  }
}

if (bxh3Move) {
  const undoInfo = makeMove(state, bxh3Move);
  console.log('\nAfter Bxh3:');
  printBoard(state);
  console.log('Eval (from white POV):', evaluate(state));
  
  // Now what second moves are available?
  const secondMoves = generateLegalMoves(state, BLACK);
  console.log('\nSecond moves available:', secondMoves.length);
  
  // Show all second moves that could follow
  console.log('Some options:');
  for (const move2 of secondMoves.slice(0, 10)) {
    const from = move2 & 0x7F;
    const to = (move2 >> 7) & 0x7F;
    console.log(`  ${squareToAlgebraic(from)} -> ${squareToAlgebraic(to)}`);
  }
  
  undoMove(state, bxh3Move, undoInfo);
}

console.log('\n=== What does the engine recommend at depth 3? ===');
const bestTurn = findBestTurn(state, 3, BLACK);
console.log('Engine recommendation:', turnToString(state, bestTurn));

console.log('\n=== What does the engine recommend at depth 4? ===');
const bestTurn4 = findBestTurn(state, 4, BLACK);
console.log('Engine recommendation:', turnToString(state, bestTurn4));

// Let's also manually evaluate Bxh3 + some second move
console.log('\n=== Manual evaluation of Bxh3 + Bd7 ===');
if (bxh3Move) {
  const undoInfo1 = makeMove(state, bxh3Move);
  
  // Find Bd7 (bishop retreat)
  const secondMoves = generateLegalMoves(state, BLACK);
  for (const move2 of secondMoves) {
    const from = move2 & 0x7F;
    const to = (move2 >> 7) & 0x7F;
    if (squareToAlgebraic(to) === 'd7') {
      const undoInfo2 = makeMove(state, move2);
      console.log(`After Bxh3 B${squareToAlgebraic(from)}d7:`);
      printBoard(state);
      console.log('Eval (from white POV):', evaluate(state));
      undoMove(state, move2, undoInfo2);
      break;
    }
  }
  
  undoMove(state, bxh3Move, undoInfo1);
}
